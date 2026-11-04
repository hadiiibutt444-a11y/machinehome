import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, MapPin, MessageCircle, Phone, Mail, Clock } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";

export function SiteFooter({ settings, categories }: { settings: SiteSettings; categories: { name: string; slug: string }[] }) {
  const name = settings.companyName || "MACHINE HOME";
  return (
    <footer className="site-footer bg-navy text-navy-foreground">
      <div className="container-site grid gap-10 py-20 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="font-display text-xl font-extrabold">{name}</div>
          <p className="mt-3 text-sm leading-relaxed text-navy-muted">{settings.footerText}</p>
          <div className="mt-5 flex gap-2">
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="grid h-9 w-9 place-items-center rounded-sm border border-navy-foreground/15 hover:bg-navy-foreground/10"><Facebook className="h-4 w-4" /></a>
            )}
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid h-9 w-9 place-items-center rounded-sm border border-navy-foreground/15 hover:bg-navy-foreground/10"><Instagram className="h-4 w-4" /></a>
            )}
          </div>
        </div>
        <div>
          <div className="eyebrow">Company</div>
          <ul className="mt-4 space-y-2 text-sm text-navy-muted">
            <li><Link to="/about" className="hover:text-navy-foreground">About Us</Link></li>
            <li><Link to="/products" className="hover:text-navy-foreground">Products</Link></li>
            <li><Link to="/spare-parts" className="hover:text-navy-foreground">Spare Parts</Link></li>
            <li><Link to="/why-choose-us" className="hover:text-navy-foreground">Why Choose Us</Link></li>
            <li><Link to="/contact" className="hover:text-navy-foreground">Contact</Link></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow">Categories</div>
          <ul className="mt-4 space-y-2 text-sm text-navy-muted">
            {categories.slice(0, 7).map((c) => (
              <li key={c.slug}><Link to="/categories/$slug" params={{ slug: c.slug }} className="hover:text-navy-foreground">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <div className="eyebrow">Contact</div>
          <ul className="mt-4 space-y-3 text-sm text-navy-muted">
            {settings.address && <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{settings.address}</li>}
            {settings.whatsapp && <li><a className="flex gap-2 hover:text-navy-foreground" href={waLink(settings.whatsapp)} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />{settings.whatsapp}</a></li>}
            {settings.phone && <li><a className="flex gap-2 hover:text-navy-foreground" href={`tel:${settings.phone}`}><Phone className="h-4 w-4" />{settings.phone}</a></li>}
            {settings.email && <li><a className="flex gap-2 hover:text-navy-foreground" href={`mailto:${settings.email}`}><Mail className="h-4 w-4" />{settings.email}</a></li>}
            {settings.hours && <li className="flex gap-2"><Clock className="h-4 w-4" />{settings.hours}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="container-site py-5 text-xs text-navy-muted">© {new Date().getFullYear()} {settings.copyright || `${name}. All rights reserved.`}</div>
      </div>
    </footer>
  );
}
