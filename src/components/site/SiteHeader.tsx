import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, Search, ShoppingCart, ShieldCheck, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import type { SiteSettings } from "@/lib/types";

const LINKS = [
  { key: "home", to: "/", label: "Home" },
  { key: "about", to: "/about", label: "About Us" },
  { key: "products", to: "/products", label: "Products" },
  { key: "spareParts", to: "/spare-parts", label: "Spare Parts" },
  { key: "why", to: "/why-choose-us", label: "Why Choose Us" },
  { key: "contact", to: "/contact", label: "Contact" },
] as const;

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const nav = settings.nav ?? {};
  const links = LINKS.filter((l) => l.key === "home" || nav[l.key] !== false);
  const name = settings.companyName || "MACHINE HOME";

  return (
    <header className="sticky top-0 z-40 border-b border-navy-foreground/10 bg-navy/95 text-navy-foreground backdrop-blur">
      <div className="container-site flex h-16 items-center justify-between gap-4 md:h-20">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          {settings.logoUrl ? (
            <img src={settings.logoUrl} alt={name} className="h-9 w-auto md:h-11" />
          ) : (
            <span className="grid h-9 w-9 place-items-center rounded-sm bg-electric font-display text-sm font-black text-electric-foreground">MH</span>
          )}
          <span className="font-display text-lg font-extrabold tracking-tight md:text-xl">{name}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-sm px-3 py-2 text-sm font-semibold text-navy-muted transition-colors hover:text-navy-foreground"
              activeProps={{ className: "text-navy-foreground" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link to="/products" aria-label="Search products" className="grid h-10 w-10 place-items-center rounded-sm text-navy-muted hover:text-navy-foreground">
            <Search className="h-5 w-5" />
          </Link>
          <Link to="/cart" aria-label={`Cart, ${count} items`} className="relative grid h-10 w-10 place-items-center rounded-sm text-navy-muted hover:text-navy-foreground">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-electric px-1 text-[10px] font-bold text-electric-foreground">{count}</span>
            )}
          </Link>
          <Link to="/admin/login" aria-label="Admin" className="hidden h-10 w-10 place-items-center rounded-sm text-navy-muted/60 hover:text-navy-foreground sm:grid">
            <ShieldCheck className="h-4 w-4" />
          </Link>
          <button className="grid h-10 w-10 place-items-center lg:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-navy-foreground/10 lg:hidden" aria-label="Mobile">
          <div className="container-site flex flex-col py-3">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="border-b border-navy-foreground/5 py-3 text-base font-semibold">
                {l.label}
              </Link>
            ))}
            <Link to="/admin/login" onClick={() => setOpen(false)} className="py-3 text-sm text-navy-muted">Admin</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
