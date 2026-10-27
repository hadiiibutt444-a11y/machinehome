import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { ProductWithImages, SiteSettings } from "./types";

const PRODUCT_SELECT = "*, product_images(*), categories(id,name,slug)";

export const getSiteBundle = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./db.server");
  const db = publicDb();
  const [settings, sections, slides, categories, featured, testimonials] = await Promise.all([
    db.from("site_settings").select("data").eq("id", 1).maybeSingle(),
    db.from("homepage_sections").select("*").order("sort_order"),
    db.from("hero_slides").select("*").eq("active", true).order("sort_order"),
    db.from("categories").select("*").eq("active", true).order("sort_order"),
    db.from("products").select(PRODUCT_SELECT).eq("published", true).eq("featured", true).order("sort_order").limit(8),
    db.from("testimonials").select("*").eq("published", true).order("sort_order"),
  ]);
  return {
    settings: (settings.data?.data ?? {}) as SiteSettings,
    sections: sections.data ?? [],
    slides: slides.data ?? [],
    categories: categories.data ?? [],
    featured: (featured.data ?? []) as unknown as ProductWithImages[],
    testimonials: testimonials.data ?? [],
  };
});

export const getSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./db.server");
  const db = publicDb();
  const [s, c] = await Promise.all([
    db.from("site_settings").select("data").eq("id", 1).maybeSingle(),
    db.from("categories").select("id,name,slug").eq("active", true).order("sort_order"),
  ]);
  return { settings: (s.data?.data ?? {}) as SiteSettings, categories: c.data ?? [] };
});

const listSchema = z.object({
  category: z.string().max(120).optional(),
  q: z.string().max(120).optional(),
  sort: z.enum(["newest", "name", "price_asc", "price_desc"]).optional(),
});

export const listProducts = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => listSchema.parse(d ?? {}))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./db.server");
    const db = publicDb();
    let categoryId: string | null = null;
    if (data.category) {
      const { data: cat } = await db.from("categories").select("id").eq("slug", data.category).maybeSingle();
      if (!cat) return [] as ProductWithImages[];
      categoryId = cat.id;
    }
    let q = db.from("products").select(PRODUCT_SELECT).eq("published", true);
    if (categoryId) q = q.eq("category_id", categoryId);
    if (data.q) {
      const term = data.q.replace(/[,%()]/g, " ").trim();
      if (term) q = q.or(`name.ilike.%${term}%,model.ilike.%${term}%,sku.ilike.%${term}%,short_description.ilike.%${term}%,brand.ilike.%${term}%`);
    }
    switch (data.sort) {
      case "name": q = q.order("name"); break;
      case "price_asc": q = q.order("price", { ascending: true, nullsFirst: false }); break;
      case "price_desc": q = q.order("price", { ascending: false, nullsFirst: false }); break;
      default: q = q.order("created_at", { ascending: false });
    }
    const { data: rows } = await q.limit(200);
    return (rows ?? []) as unknown as ProductWithImages[];
  });

export const getCategory = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(120) }).parse(d))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./db.server");
    const { data: cat } = await publicDb().from("categories").select("*").eq("slug", data.slug).eq("active", true).maybeSingle();
    return cat;
  });

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./db.server");
    const db = publicDb();
    const { data: p } = await db.from("products").select(PRODUCT_SELECT).eq("slug", data.slug).eq("published", true).maybeSingle();
    if (!p) return null;
    const product = p as unknown as ProductWithImages;
    let related: ProductWithImages[] = [];
    if (product.related_ids?.length) {
      const { data: r } = await db.from("products").select(PRODUCT_SELECT).in("id", product.related_ids).eq("published", true);
      related = (r ?? []) as unknown as ProductWithImages[];
    }
    if (related.length < 4 && product.category_id) {
      const { data: r } = await db.from("products").select(PRODUCT_SELECT).eq("category_id", product.category_id).eq("published", true).neq("id", product.id).limit(4);
      for (const x of (r ?? []) as unknown as ProductWithImages[]) if (!related.find((y) => y.id === x.id)) related.push(x);
    }
    return { product, related: related.slice(0, 4) };
  });

const inquirySchema = z.object({
  kind: z.enum(["contact", "quote"]),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30).regex(/^[+\d\s()-]+$/, "Invalid phone"),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().max(4000).optional(),
  website: z.string().max(0).optional(), // honeypot
  items: z
    .array(z.object({ name: z.string().max(200), model: z.string().max(120).nullable().optional(), sku: z.string().max(120).nullable().optional(), qty: z.number().int().min(1).max(999), price: z.number().nullable().optional() }))
    .max(50)
    .optional(),
});

export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => inquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { publicDb } = await import("./db.server");
    const { error } = await publicDb().from("inquiries").insert({
      kind: data.kind,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      subject: data.subject || null,
      message: data.message ?? "",
      items: data.items ?? [],
    });
    if (error) {
      if (error.message.includes("Too many")) throw new Error("Too many inquiries. Please try again in a few minutes.");
      throw new Error("Could not send your inquiry. Please try WhatsApp instead.");
    }
    return { ok: true };
  });
