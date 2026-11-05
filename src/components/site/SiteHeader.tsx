import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, Search, ShoppingCart, ShieldCheck, X, ArrowUpRight, Cog, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <header className="site-header sticky top-0 z-40 border-b bg-card text-foreground">
      <div className="hidden border-b bg-muted text-muted-foreground md:block"><div className="container-site flex h-8 items-center justify-between text-[11px]"><span>Workshop & Industrial Equipment Specialists</span><span className="flex items-center gap-2"><MapPin className="h-3 w-3" /> Pakistan · Nationwide Supply</span></div></div>
      <div className="container-site flex h-[72px] items-center justify-between gap-3 md:h-[88px]">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          {settings.logoUrl ? (
            <img src={settings.logoUrl} alt={name} className="h-9 w-auto md:h-11" />
          ) : (
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-navy text-navy-foreground"><Cog className="h-7 w-7" strokeWidth={1.5} /></span>
          )}
          <span className="min-w-0 font-display text-base font-bold leading-tight md:text-xl">{name}<span className="mt-1 block font-sans text-[9px] font-medium text-muted-foreground md:text-[10px]">WORKSHOP & INDUSTRIAL EQUIPMENT</span></span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="border-b-2 border-transparent px-2.5 py-3 text-xs font-medium text-muted-foreground transition-colors hover:text-electric"
              activeProps={{ className: "border-electric text-electric" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Button asChild size="icon" variant="ghost"><Link to="/products" aria-label="Search products" className="text-muted-foreground">
            <Search className="h-5 w-5" />
          </Link></Button>
          <Button asChild size="icon" variant="ghost"><Link to="/cart" aria-label={`Cart, ${count} items`} className="relative text-muted-foreground">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-electric px-1 text-[10px] font-bold text-electric-foreground">{count}</span>
            )}
          </Link></Button>
          <Link to="/admin/login" aria-label="Admin" className="hidden h-9 w-9 place-items-center text-muted-foreground hover:text-electric sm:grid">
            <ShieldCheck className="h-4 w-4" />
          </Link>
          <Button asChild className="ml-2 hidden xl:inline-flex"><Link to="/contact">Get a Quote <ArrowUpRight /></Link></Button>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>
      {open && (
        <nav className="border-t lg:hidden" aria-label="Mobile">
          <div className="container-site flex flex-col py-3">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="border-b py-3 text-base font-semibold" activeProps={{ className: "text-electric" }} activeOptions={{ exact: l.to === "/" }}>
                {l.label}
              </Link>
            ))}
            <Link to="/admin/login" onClick={() => setOpen(false)} className="py-3 text-sm text-muted-foreground">Admin</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
