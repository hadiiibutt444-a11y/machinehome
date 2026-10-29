import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronRight, ImageOff, Minus, Plus, ShoppingCart, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { productQuery, settingsQuery } from "@/lib/queries";
import { useCart } from "@/lib/cart";
import { DEFAULT_SETTINGS, formatPrice, type Spec } from "@/lib/types";
import { productWaMessage, waLink } from "@/lib/whatsapp";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ context, params }) => {
    const r = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!r) throw notFound();
    const p = r.product;
    const img = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)[0]?.url ?? null;
    return { title: p.seo_title || `${p.name}${p.model ? ` ${p.model}` : ""} — MACHINE HOME`, description: p.seo_description || p.short_description || p.name, img };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: loaderData.title },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.description },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Product unavailable — MACHINE HOME" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
});

function List({ title, items }: { title: string; items: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">{items.map((x, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric" />{x}</li>)}</ul>
    </div>
  );
}

function ProductPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(productQuery(slug));
  const { data: s } = useQuery(settingsQuery());
  const settings = { ...DEFAULT_SETTINGS, ...(s?.settings ?? {}) };
  const { add } = useCart();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  if (!data) return null;
  const { product: p, related } = data;
  const imgs = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order);
  const price = p.sale_price ?? p.price;
  const showPrice = !p.quote_only && price != null;
  const specs = (Array.isArray(p.specs) ? p.specs : []) as Spec[];
  const cur = imgs[active]?.url;

  return (
    <div className="container-site py-8 md:py-12">
      <nav className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-foreground">Home</Link><ChevronRight className="h-3 w-3" />
        <Link to="/products" className="hover:text-foreground">Products</Link>
        {p.categories && <><ChevronRight className="h-3 w-3" /><Link to="/categories/$slug" params={{ slug: p.categories.slug }} className="hover:text-foreground">{p.categories.name}</Link></>}
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <button onClick={() => cur && setZoom(true)} className="block aspect-square w-full overflow-hidden rounded-md border bg-card" aria-label="Enlarge image">
            {cur ? <img src={cur} alt={imgs[active]?.alt || p.name} className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-muted-foreground"><ImageOff className="h-10 w-10" /></div>}
          </button>
          {imgs.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {imgs.map((im, i) => (
                <button key={im.id} onClick={() => setActive(i)} className={`aspect-square overflow-hidden rounded-sm border-2 bg-card ${i === active ? "border-electric" : "border-transparent"}`} aria-label={`Image ${i + 1}`}>
                  <img src={im.url} alt={im.alt || p.name} loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="eyebrow">{p.categories?.name}</div>
          <h1 className="mt-2 font-display text-3xl font-extrabold md:text-4xl">{p.name}</h1>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
            {p.model && <div><dt className="text-muted-foreground">Model</dt><dd className="font-semibold">{p.model}</dd></div>}
            {p.sku && <div><dt className="text-muted-foreground">Product code</dt><dd className="font-semibold">{p.sku}</dd></div>}
            {p.brand && <div><dt className="text-muted-foreground">Brand</dt><dd className="font-semibold">{p.brand}</dd></div>}
          </dl>
          {p.short_description && <p className="mt-5 text-muted-foreground">{p.short_description}</p>}
          <div className="mt-6 border-y py-5 font-display text-2xl font-extrabold">
            {showPrice ? (
              <>{formatPrice(price, p.currency)}{p.sale_price != null && p.price != null && <span className="ml-3 text-base font-medium text-muted-foreground line-through">{formatPrice(p.price, p.currency)}</span>}</>
            ) : (
              <div><span className="text-electric">Request a Quote</span><p className="mt-1 font-sans text-sm font-normal text-muted-foreground">Pricing will be confirmed by our team.</p></div>
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex h-10 items-center rounded-md border">
              <button className="grid h-10 w-10 place-items-center" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></button>
              <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
              <button className="grid h-10 w-10 place-items-center" aria-label="Increase" onClick={() => setQty((q) => Math.min(999, q + 1))}><Plus className="h-4 w-4" /></button>
            </div>
            <Button size="lg" onClick={() => { add({ id: p.id, slug: p.slug, name: p.name, model: p.model, sku: p.sku, image: imgs[0]?.url ?? null, price: showPrice ? Number(price) : null, quoteOnly: !showPrice }, qty); toast.success("Added to cart"); }}>
              <ShoppingCart /> Add to Cart
            </Button>
            <Button asChild size="lg" variant="whatsapp"><a href={waLink(settings.whatsapp, productWaMessage(p.name, p.model))} target="_blank" rel="noreferrer">WhatsApp Inquiry</a></Button>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          {p.description && (
            <div><h2 className="font-display text-2xl font-bold">Description</h2><div className="mt-4 space-y-3 whitespace-pre-line text-muted-foreground">{p.description}</div></div>
          )}
          {specs.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold">Technical specifications</h2>
              <table className="mt-4 w-full overflow-hidden rounded-md border text-sm">
                <tbody>{specs.map((sp, i) => <tr key={i} className="border-b last:border-0 odd:bg-muted/50"><th className="w-1/2 px-4 py-3 text-left font-semibold">{sp.label}</th><td className="px-4 py-3 text-muted-foreground">{sp.value}</td></tr>)}</tbody>
              </table>
            </div>
          )}
          {p.video_url && (
            <div><h2 className="font-display text-2xl font-bold">Video</h2><a href={p.video_url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-electric hover:underline">Watch product video</a></div>
          )}
        </div>
        <div className="space-y-8">
          <List title="Key features" items={p.features} />
          <List title="Applications" items={p.applications} />
          <List title="Included accessories" items={p.accessories} />
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="font-display text-2xl font-bold">Related products</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </div>
      )}

      {zoom && cur && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/95 p-4" onClick={() => setZoom(false)} role="dialog" aria-label="Image preview">
          <button className="absolute right-4 top-4 text-navy-foreground" aria-label="Close"><X className="h-7 w-7" /></button>
          <img src={cur} alt={p.name} className="max-h-[90vh] max-w-full object-contain" />
        </div>
      )}
    </div>
  );
}
