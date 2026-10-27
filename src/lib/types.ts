import type { Database } from "@/integrations/supabase/types";

type T = Database["public"]["Tables"];
export type Category = T["categories"]["Row"];
export type Product = T["products"]["Row"];
export type ProductImage = T["product_images"]["Row"];
export type HeroSlide = T["hero_slides"]["Row"];
export type Testimonial = T["testimonials"]["Row"];
export type Inquiry = T["inquiries"]["Row"];
export type SectionRow = T["homepage_sections"]["Row"];

export type ProductWithImages = Product & {
  product_images: ProductImage[];
  categories: Pick<Category, "id" | "name" | "slug"> | null;
};

export type Spec = { label: string; value: string };

export type SiteSettings = {
  companyName: string;
  tagline?: string;
  logoUrl?: string | null;
  whatsapp: string;
  whatsappMessage?: string;
  phone?: string;
  email?: string;
  address?: string;
  hours?: string;
  facebook?: string;
  instagram?: string;
  mapUrl?: string;
  footerText?: string;
  copyright?: string;
  nav?: Record<string, boolean>;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  companyName: "MACHINE HOME",
  whatsapp: "+923084278833",
  nav: {},
};

export function mainImage(p: { product_images?: ProductImage[] | null }) {
  const imgs = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  return imgs[0]?.url ?? null;
}

export function formatPrice(n: number | null | undefined, currency = "PKR") {
  if (n == null) return null;
  return `${currency === "PKR" ? "Rs." : currency} ${Number(n).toLocaleString("en-PK")}`;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
