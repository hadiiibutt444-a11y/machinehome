import { Link } from "@tanstack/react-router";
import { ImageOff, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { formatPrice, mainImage, type ProductWithImages } from "@/lib/types";

export function ProductCard({ p }: { p: ProductWithImages }) {
  const { add } = useCart();
  const img = mainImage(p);
  const price = p.sale_price ?? p.price;
  const showPrice = !p.quote_only && price != null;
  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-electric hover:shadow-lift">
      <Link to="/products/$slug" params={{ slug: p.slug }} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        {img ? (
          <img src={img} alt={p.name} loading="lazy" className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="grid h-full place-items-center text-muted-foreground"><ImageOff className="h-8 w-8" /></div>
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {p.featured && <span className="rounded-sm bg-navy px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-foreground">Featured</span>}
          {p.is_new && <span className="rounded-sm bg-electric px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-electric-foreground">New</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{p.categories?.name ?? "Equipment"}</div>
        <Link to="/products/$slug" params={{ slug: p.slug }} className="mt-1.5 font-display text-lg font-bold leading-snug hover:text-electric">{p.name}</Link>
        {(p.model || p.sku) && <div className="mt-1 text-xs text-muted-foreground">{p.model && `Model ${p.model}`}{p.model && p.sku && " · "}{p.sku && `Code ${p.sku}`}</div>}
        {p.short_description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.short_description}</p>}
        <div className="mt-auto pt-4">
          <div className="mb-3 font-display text-base font-bold">
            {showPrice ? (
              <>
                {formatPrice(price, p.currency)}
                {p.sale_price != null && p.price != null && <span className="ml-2 text-sm font-medium text-muted-foreground line-through">{formatPrice(p.price, p.currency)}</span>}
              </>
            ) : (
              <span className="text-electric">Request a Quote</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/products/$slug" params={{ slug: p.slug }}>View Details</Link></Button>
            <Button
              size="sm"
              onClick={() => {
                add({ id: p.id, slug: p.slug, name: p.name, model: p.model, sku: p.sku, image: img, price: showPrice ? Number(price) : null, quoteOnly: !showPrice });
                toast.success(`${p.name} added to cart`);
              }}
            >
              <ShoppingCart /> Add
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="h-96 animate-pulse rounded-md bg-muted" />
      ))}
    </div>
  );
}
