import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { productsQuery } from "@/lib/queries";
import { ProductCard, ProductGridSkeleton } from "./ProductCard";

type Sort = "newest" | "name" | "price_asc" | "price_desc";
const PAGE = 12;

export function Catalog({ category, categories }: { category?: string; categories?: { name: string; slug: string }[] }) {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [cat, setCat] = useState(category ?? "");
  const [limit, setLimit] = useState(PAGE);
  const [maxPrice, setMaxPrice] = useState("");
  const { data, isLoading, isError } = useQuery(productsQuery({ category: cat || undefined, q: term || undefined, sort }));

  const filtered = useMemo(() => {
    const mp = Number(maxPrice);
    if (!maxPrice || !mp) return data ?? [];
    return (data ?? []).filter((p) => !p.quote_only && (p.sale_price ?? p.price) != null && Number(p.sale_price ?? p.price) <= mp);
  }, [data, maxPrice]);

  return (
    <div>
      <form className="grid gap-3 border-y bg-muted/50 px-0 py-5 md:grid-cols-[1fr_auto_auto_auto]" onSubmit={(e) => { e.preventDefault(); setTerm(q); setLimit(PAGE); }}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => setTerm(q)} placeholder="Search by name, model, code or specification" className="pl-9" aria-label="Search products" />
        </div>
        {categories && (
          <select value={cat} onChange={(e) => { setCat(e.target.value); setLimit(PAGE); }} className="h-9 rounded-md border bg-background px-3 text-sm" aria-label="Category">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        )}
        <Input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ""))} placeholder="Max price (Rs.)" inputMode="numeric" className="md:w-40" aria-label="Maximum price" />
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-9 rounded-md border bg-background px-3 text-sm" aria-label="Sort">
          <option value="newest">Newest</option>
          <option value="name">Name A–Z</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </form>

      <div className="mt-8">
        {isLoading ? (
          <ProductGridSkeleton />
        ) : isError ? (
          <div className="rounded-md border p-10 text-center text-destructive">Could not load products. Please refresh.</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-md border border-dashed p-14 text-center">
            <div className="font-display text-lg font-bold">No products found</div>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search, or contact us on WhatsApp — we may have it in stock.</p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-muted-foreground">{filtered.length} product{filtered.length === 1 ? "" : "s"}</div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.slice(0, limit).map((p) => <ProductCard key={p.id} p={p} />)}</div>
            {filtered.length > limit && (
              <div className="mt-10 text-center"><Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>Load more</Button></div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function PageHero({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) {
  return (
    <section className="border-b border-border bg-muted py-14 text-foreground md:py-20">
      <div className="container-site">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 className="mt-3 font-display text-3xl font-semibold md:text-5xl">{title}</h1>
        {sub && <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{sub}</p>}
      </div>
    </section>
  );
}
