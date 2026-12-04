import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Gallery, type Img } from "@/components/admin/ImageDrop";
import { formatPrice, mainImage, slugify, type Product, type ProductImage, type Spec } from "@/lib/types";
import type { Json } from "@/integrations/supabase/types";
import { AdminTitle } from "./admin";

export const Route = createFileRoute("/admin/products")({ component: Products });

type Row = Product & { product_images: ProductImage[] };
type Draft = Partial<Product> & { name: string; images: Img[]; specsText: string; featuresText: string; applicationsText: string; accessoriesText: string };

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

function toDraft(p?: Row): Draft {
  const specs = (Array.isArray(p?.specs) ? p!.specs : []) as Spec[];
  return {
    ...(p ?? { published: true, quote_only: false, featured: false, is_new: false, currency: "PKR" }),
    name: p?.name ?? "",
    images: [...(p?.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((i) => ({ url: i.url, path: i.path, alt: i.alt, id: i.id })),
    specsText: specs.map((s) => `${s.label}: ${s.value}`).join("\n"),
    featuresText: (p?.features ?? []).join("\n"),
    applicationsText: (p?.applications ?? []).join("\n"),
    accessoriesText: (p?.accessories ?? []).join("\n"),
  };
}

function Products() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["admin", "products"], queryFn: async () => ((await supabase.from("products").select("*, product_images(*)").order("created_at", { ascending: false })).data ?? []) as Row[] });
  const { data: cats = [] } = useQuery({ queryKey: ["admin", "categories"], queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [] });
  const [edit, setEdit] = useState<Draft | null>(null);
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState(false);
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["products"] }); qc.invalidateQueries({ queryKey: ["product"] }); qc.invalidateQueries({ queryKey: ["bundle"] }); };

  const save = async () => {
    if (!edit?.name.trim()) return toast.error("Name is required");
    setSaving(true);
    const specs = lines(edit.specsText).map((l) => { const [a, ...b] = l.split(":"); return { label: a.trim(), value: b.join(":").trim() }; });
    const num = (v: unknown) => (v === "" || v == null ? null : Number(v));
    const row = {
      name: edit.name, slug: edit.slug || slugify(edit.name), category_id: edit.category_id || null, brand: edit.brand || null, model: edit.model || null, sku: edit.sku || null,
      short_description: edit.short_description ?? "", description: edit.description ?? "", price: num(edit.price), sale_price: num(edit.sale_price),
      quote_only: !!edit.quote_only, published: edit.published ?? true, featured: !!edit.featured, is_new: !!edit.is_new, video_url: edit.video_url || null,
      seo_title: edit.seo_title || null, seo_description: edit.seo_description || null,
      specs: specs as unknown as NonNullable<Json>, features: lines(edit.featuresText), applications: lines(edit.applicationsText), accessories: lines(edit.accessoriesText),
    };
    const res = edit.id ? await supabase.from("products").update(row).eq("id", edit.id).select("id").single() : await supabase.from("products").insert(row).select("id").single();
    if (res.error) { setSaving(false); return toast.error(res.error.message); }
    const pid = res.data.id;
    await supabase.from("product_images").delete().eq("product_id", pid);
    if (edit.images.length) {
      const { error } = await supabase.from("product_images").insert(edit.images.map((i, n) => ({ product_id: pid, url: i.url, path: i.path ?? null, alt: i.alt ?? null, sort_order: n })));
      if (error) toast.error(error.message);
    }
    setSaving(false); toast.success("Product saved"); setEdit(null); refresh();
  };
  const del = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
  };

  const shown = data.filter((p) => !q || `${p.name} ${p.model ?? ""} ${p.sku ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setEdit((d) => (d ? { ...d, [k]: e.target.value } : d));

  return (
    <div>
      <AdminTitle title="Products" sub={`${data.length} products`} action={<Button onClick={() => setEdit(toDraft())}>Add product</Button>} />
      <Input className="mb-4 max-w-sm" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="divide-y rounded-md border bg-card">
        {shown.length === 0 && <div className="p-8 text-center text-sm text-muted-foreground">No products yet.</div>}
        {shown.map((p) => {
          const img = mainImage(p);
          return (
            <div key={p.id} className="flex items-center gap-3 p-3">
              {img ? <img src={img} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-muted" />}
              <div className="min-w-0 flex-1"><div className="truncate font-semibold">{p.name}</div><div className="text-xs text-muted-foreground">{p.quote_only ? "Price on request" : formatPrice(p.sale_price ?? p.price) ?? "No price"} {p.published ? "" : "· draft"}</div></div>
              <Button variant="outline" size="sm" onClick={() => setEdit(toDraft(p))}>Edit</Button>
              <Button variant="ghost" size="sm" onClick={() => del(p.id)}>Delete</Button>
            </div>
          );
        })}
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader><DialogTitle>{edit?.id ? "Edit product" : "New product"}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-4">
              <Gallery folder="products" images={edit.images} onChange={(images) => setEdit({ ...edit, images })} />
              <div className="grid gap-3 md:grid-cols-2">
                <Input placeholder="Product name" value={edit.name} onChange={set("name")} />
                <Input placeholder="Slug (auto)" value={edit.slug ?? ""} onChange={(e) => setEdit({ ...edit, slug: slugify(e.target.value) })} />
                <select value={edit.category_id ?? ""} onChange={set("category_id")} className="h-9 rounded-md border bg-background px-3 text-sm"><option value="">No category</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                <Input placeholder="Brand" value={edit.brand ?? ""} onChange={set("brand")} />
                <Input placeholder="Model" value={edit.model ?? ""} onChange={set("model")} />
                <Input placeholder="SKU / code" value={edit.sku ?? ""} onChange={set("sku")} />
                <Input placeholder="Price (Rs.)" inputMode="numeric" value={edit.price ?? ""} onChange={set("price")} />
                <Input placeholder="Sale price (Rs.)" inputMode="numeric" value={edit.sale_price ?? ""} onChange={set("sale_price")} />
                <Input className="md:col-span-2" placeholder="Video link (YouTube)" value={edit.video_url ?? ""} onChange={set("video_url")} />
              </div>
              <Textarea placeholder="Short description" value={edit.short_description ?? ""} onChange={set("short_description")} />
              <Textarea rows={5} placeholder="Full description" value={edit.description ?? ""} onChange={set("description")} />
              <Textarea rows={4} placeholder={"Specifications, one per line\nPower: 1500W"} value={edit.specsText} onChange={set("specsText")} />
              <div className="grid gap-3 md:grid-cols-3">
                <Textarea rows={4} placeholder="Features (one per line)" value={edit.featuresText} onChange={set("featuresText")} />
                <Textarea rows={4} placeholder="Applications (one per line)" value={edit.applicationsText} onChange={set("applicationsText")} />
                <Textarea rows={4} placeholder="Accessories (one per line)" value={edit.accessoriesText} onChange={set("accessoriesText")} />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Input placeholder="SEO title" value={edit.seo_title ?? ""} onChange={set("seo_title")} />
                <Input placeholder="SEO description" value={edit.seo_description ?? ""} onChange={set("seo_description")} />
              </div>
              <div className="flex flex-wrap gap-5 text-sm">
                {([["published", "Published"], ["featured", "Featured"], ["is_new", "New arrival"], ["quote_only", "Price on request"]] as const).map(([k, l]) => (
                  <label key={k} className="flex items-center gap-2"><Switch checked={!!edit[k]} onCheckedChange={(v) => setEdit({ ...edit, [k]: v })} /> {l}</label>
                ))}
              </div>
              <Button className="w-full" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save product"}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
