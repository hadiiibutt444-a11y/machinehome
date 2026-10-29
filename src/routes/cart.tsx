import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ImageOff, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { settingsQuery } from "@/lib/queries";
import { DEFAULT_SETTINGS, formatPrice } from "@/lib/types";
import { cartWaMessage, waLink } from "@/lib/whatsapp";
import { InquiryForm } from "@/components/site/InquiryForm";
import { PageHero } from "@/components/site/Catalog";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart & Quote Request — MACHINE HOME" },
      { name: "description", content: "Review selected equipment and request a quotation from MACHINE HOME." },
      { property: "og:title", content: "Cart — MACHINE HOME" },
      { property: "og:description", content: "Request a quotation for selected equipment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const { data } = useQuery(settingsQuery());
  const settings = { ...DEFAULT_SETTINGS, ...(data?.settings ?? {}) };
  const lines = cart.items.map((i) => ({ name: i.name, model: i.model, sku: i.sku, qty: i.qty, price: i.quoteOnly ? null : i.price ?? null }));
  const hasQuote = cart.items.some((i) => i.quoteOnly);

  return (
    <>
      <PageHero eyebrow="Cart" title="Your selection" sub="This is a quote-request store. Send your list and our team will confirm pricing and availability — no online payment is taken." />
      <div className="container-site py-12">
        {cart.items.length === 0 ? (
          <div className="rounded-md border border-dashed p-16 text-center">
            <ShoppingCart className="mx-auto h-10 w-10 text-muted-foreground" />
            <div className="mt-4 font-display text-xl font-bold">Your cart is empty</div>
            <p className="mt-1 text-sm text-muted-foreground">Browse our catalog and add equipment you're interested in.</p>
            <Button asChild className="mt-6"><Link to="/products">Browse products</Link></Button>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div className="divide-y rounded-md border bg-card">
              {cart.items.map((i) => (
                <div key={i.id} className="flex gap-4 p-4">
                  <Link to="/products/$slug" params={{ slug: i.slug }} className="h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-muted">
                    {i.image ? <img src={i.image} alt={i.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-muted-foreground"><ImageOff className="h-5 w-5" /></div>}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to="/products/$slug" params={{ slug: i.slug }} className="font-semibold hover:text-electric">{i.name}</Link>
                    <div className="text-xs text-muted-foreground">{[i.model && `Model ${i.model}`, i.sku && `Code ${i.sku}`].filter(Boolean).join(" · ")}</div>
                    <div className="mt-1 text-sm font-semibold">{i.quoteOnly || i.price == null ? <span className="text-electric">Price on request</span> : formatPrice(i.price * i.qty)}</div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex h-8 items-center rounded-md border">
                        <button className="grid h-8 w-8 place-items-center" aria-label="Decrease" onClick={() => cart.setQty(i.id, i.qty - 1)}><Minus className="h-3 w-3" /></button>
                        <span className="w-8 text-center text-sm">{i.qty}</span>
                        <button className="grid h-8 w-8 place-items-center" aria-label="Increase" onClick={() => cart.setQty(i.id, i.qty + 1)}><Plus className="h-3 w-3" /></button>
                      </div>
                      <button onClick={() => cart.remove(i.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between p-4">
                <span className="text-sm text-muted-foreground">Subtotal (priced items)</span>
                <span className="font-display text-lg font-bold">{formatPrice(cart.subtotal)}</span>
              </div>
              {hasQuote && <p className="px-4 pb-4 text-xs text-muted-foreground">Items marked "price on request" will be quoted by our team.</p>}
            </div>
            <div className="space-y-4">
              <div className="rounded-md border bg-card p-6 shadow-card">
                <h2 className="font-display text-xl font-bold">Request a quote</h2>
                <p className="mt-1 mb-5 text-sm text-muted-foreground">We'll contact you with pricing and availability.</p>
                <InquiryForm kind="quote" items={lines} defaultSubject="Quote request" onSent={() => cart.clear()} />
              </div>
              <Button asChild variant="whatsapp" size="lg" className="w-full"><a href={waLink(settings.whatsapp, cartWaMessage(lines))} target="_blank" rel="noreferrer">Send list on WhatsApp</a></Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
