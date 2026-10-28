import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import * as Icons from "lucide-react";
import { ArrowRight, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "./ProductCard";
import { InquiryForm } from "./InquiryForm";
import { waLink } from "@/lib/whatsapp";
import heroFallback from "@/assets/hero.jpg";
import aboutFallback from "@/assets/about.jpg";
import type { Category, HeroSlide, ProductWithImages, SiteSettings, Testimonial } from "@/lib/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type C = Record<string, any>;

export function SmartLink({ href, children, className, settings }: { href?: string | null; children: ReactNode; className?: string; settings?: SiteSettings }) {
  const h = href || "/";
  if (h === "whatsapp" && settings) return <a href={waLink(settings.whatsapp, settings.whatsappMessage)} target="_blank" rel="noreferrer" className={className}>{children}</a>;
  if (/^https?:/.test(h)) return <a href={h} target="_blank" rel="noreferrer" className={className}>{children}</a>;
  return <a href={h} className={className}>{children}</a>;
}

export function SectionHead({ eyebrow, heading, sub, center }: { eyebrow?: string; heading?: string; sub?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      {heading && <h2 className="mt-3 font-display text-3xl font-extrabold md:text-4xl">{heading}</h2>}
      {sub && <p className="mt-3 text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function Hero({ slides, settings }: { slides: HeroSlide[]; settings: SiteSettings }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, [slides.length]);
  const list = slides.length ? slides : [{ id: "x", headline: "Powering Workshops. Delivering Performance.", subtitle: "", image_url: null, overlay: 0.55, image_position: "center", primary_label: "Explore Products", primary_link: "/products", secondary_label: "Contact on WhatsApp", secondary_link: "whatsapp" } as HeroSlide];
  return (
    <section className="relative isolate h-[78vh] min-h-[520px] overflow-hidden bg-navy text-navy-foreground">
      {list.map((s, idx) => (
        <div key={s.id} className={`absolute inset-0 transition-opacity duration-1000 ${idx === i ? "opacity-100" : "opacity-0"}`} aria-hidden={idx !== i}>
          <img src={s.image_url || heroFallback} alt="" width={1920} height={1088} className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ objectPosition: s.image_position }} />
          <div className="absolute inset-0 -z-10 bg-hero-overlay" style={{ opacity: Math.min(1, Math.max(0, Number(s.overlay) + 0.35)) }} />
          <div className="container-site flex h-full flex-col justify-center">
            <div className={`max-w-2xl ${idx === i ? "animate-fade-up" : ""}`}>
              <div className="eyebrow">{settings.tagline || "Premium Industrial Equipment"}</div>
              <h1 className="mt-4 font-display text-4xl font-black leading-[1.05] md:text-6xl">{s.headline}</h1>
              {s.subtitle && <p className="mt-5 max-w-xl text-base text-navy-muted md:text-lg">{s.subtitle}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {s.primary_label && <Button asChild size="lg" variant="electric"><SmartLink href={s.primary_link} settings={settings}>{s.primary_label} <ArrowRight /></SmartLink></Button>}
                {s.secondary_label && <Button asChild size="lg" variant="onDark"><SmartLink href={s.secondary_link} settings={settings}>{s.secondary_label}</SmartLink></Button>}
              </div>
            </div>
          </div>
        </div>
      ))}
      {list.length > 1 && (
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
          {list.map((s, idx) => (
            <button key={s.id} aria-label={`Slide ${idx + 1}`} onClick={() => setI(idx)} className={`h-1.5 rounded-full transition-all ${idx === i ? "w-8 bg-electric" : "w-4 bg-navy-foreground/40"}`} />
          ))}
        </div>
      )}
    </section>
  );
}

export function Trust({ c }: { c: C }) {
  const items: string[] = c.items ?? [];
  if (!items.length) return null;
  return (
    <section className="border-b bg-card">
      <div className="container-site grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
        {items.map((t) => (
          <div key={t} className="flex items-center gap-2.5 text-sm font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-electric"><Check className="h-4 w-4" /></span>{t}</div>
        ))}
      </div>
    </section>
  );
}

export function About({ c }: { c: C }) {
  return (
    <section className="py-20 md:py-28">
      <div className="container-site grid items-center gap-12 md:grid-cols-2">
        <div className="relative">
          <img src={c.image_url || aboutFallback} alt="Workshop equipment" loading="lazy" width={1200} height={1408} className="aspect-[4/5] w-full rounded-md object-cover shadow-lift" />
          <div className="absolute -bottom-4 -right-4 -z-10 h-full w-full rounded-md border-2 border-electric/30" />
        </div>
        <div>
          <SectionHead eyebrow={c.eyebrow} heading={c.heading} />
          <div className="mt-6 space-y-4 text-muted-foreground">
            {String(c.body ?? "").split(/\n\n+/).map((p: string, i: number) => <p key={i}>{p}</p>)}
          </div>
          {Array.isArray(c.stats) && c.stats.length > 0 && (
            <div className="mt-8 grid grid-cols-3 gap-4 border-t pt-6">
              {c.stats.map((s: C, i: number) => <div key={i}><div className="font-display text-2xl font-extrabold">{s.value}</div><div className="text-xs text-muted-foreground">{s.label}</div></div>)}
            </div>
          )}
          {c.cta_label && <Button asChild className="mt-8" size="lg"><SmartLink href={c.cta_link}>{c.cta_label} <ArrowRight /></SmartLink></Button>}
        </div>
      </div>
    </section>
  );
}

export function CategoryGrid({ categories, c }: { categories: Category[]; c?: C }) {
  return (
    <section className="bg-muted/50 py-20 md:py-28">
      <div className="container-site">
        <SectionHead eyebrow={c?.eyebrow} heading={c?.heading} sub={c?.subheading} />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.filter((x) => x.featured).map((cat) => <CategoryCard key={cat.id} cat={cat} />)}
        </div>
      </div>
    </section>
  );
}

export function CategoryCard({ cat }: { cat: Category }) {
  return (
    <Link to="/categories/$slug" params={{ slug: cat.slug }} className="group relative flex min-h-56 flex-col justify-end overflow-hidden rounded-md bg-navy p-5 text-navy-foreground shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift">
      {cat.image_url ? (
        <img src={cat.image_url} alt={cat.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <Icons.Cog className="absolute -right-6 -top-6 h-40 w-40 text-navy-foreground/5 transition-transform duration-700 group-hover:rotate-45" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-transparent" />
      <div className="relative">
        <h3 className="font-display text-xl font-bold">{cat.name}</h3>
        {cat.description && <p className="mt-1 line-clamp-2 text-sm text-navy-muted">{cat.description}</p>}
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-electric">Explore Products <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
      </div>
    </Link>
  );
}

export function Featured({ products, c }: { products: ProductWithImages[]; c: C }) {
  return (
    <section className="py-20 md:py-28">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow={c.eyebrow} heading={c.heading} sub={c.subheading} />
          <Button asChild variant="outline"><Link to="/products">View all products <ArrowRight /></Link></Button>
        </div>
        {products.length ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="mt-10 rounded-md border border-dashed p-12 text-center text-muted-foreground">Our catalog is being updated. Contact us on WhatsApp for current availability.</div>
        )}
      </div>
    </section>
  );
}

export function Why({ c }: { c: C }) {
  const items: C[] = c.items ?? [];
  return (
    <section className="bg-navy py-20 text-navy-foreground md:py-28">
      <div className="container-site">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} sub={c.subheading} />
        <div className="mt-12 grid gap-px overflow-hidden rounded-md bg-navy-foreground/10 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => {
            const Icon = ((Icons as unknown as Record<string, Icons.LucideIcon>)[it.icon] ?? Icons.ShieldCheck);
            return (
              <div key={i} className="bg-navy p-8 transition-colors hover:bg-sidebar-accent">
                <Icon className="h-7 w-7 text-electric" />
                <h3 className="mt-5 font-display text-lg font-bold">{it.title}</h3>
                <p className="mt-2 text-sm text-navy-muted">{it.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SpareParts({ c }: { c: C }) {
  return (
    <section className="py-20 md:py-24">
      <div className="container-site grid items-center gap-8 rounded-md border bg-card p-8 shadow-card md:grid-cols-[1fr_auto] md:p-12">
        <div>
          <SectionHead eyebrow={c.eyebrow} heading={c.heading} sub={c.body} />
        </div>
        {c.cta_label && <Button asChild size="lg"><SmartLink href={c.cta_link}>{c.cta_label} <ArrowRight /></SmartLink></Button>}
      </div>
    </section>
  );
}

export function Testimonials({ items, c }: { items: Testimonial[]; c: C }) {
  if (!items.length) return null;
  return (
    <section className="bg-muted/50 py-20 md:py-28">
      <div className="container-site">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} center />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((t) => (
            <figure key={t.id} className="rounded-md border bg-card p-6 shadow-card">
              {t.rating && <div className="flex gap-0.5 text-electric">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>}
              <blockquote className="mt-3 text-sm leading-relaxed">“{t.text}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                {t.photo_url && <img src={t.photo_url} alt={t.name} className="h-10 w-10 rounded-full object-cover" loading="lazy" />}
                <div><div className="text-sm font-bold">{t.name}</div>{t.company && <div className="text-xs text-muted-foreground">{t.company}</div>}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Promo({ c, settings }: { c: C; settings: SiteSettings }) {
  return (
    <section className="bg-electric py-16 text-electric-foreground">
      <div className="container-site flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold md:text-3xl">{c.heading}</h2>
          {c.body && <p className="mt-2 opacity-90">{c.body}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          {c.cta_label && <Button asChild size="lg" variant="secondary"><SmartLink href={c.cta_link} settings={settings}>{c.cta_label}</SmartLink></Button>}
          <Button asChild size="lg" variant="onDark"><a href={waLink(settings.whatsapp, settings.whatsappMessage)} target="_blank" rel="noreferrer">WhatsApp us</a></Button>
        </div>
      </div>
    </section>
  );
}

export function ContactBlock({ c, settings }: { c: C; settings: SiteSettings }) {
  return (
    <section className="py-20 md:py-28">
      <div className="container-site grid gap-12 md:grid-cols-[1fr_1.3fr]">
        <div>
          <SectionHead eyebrow={c.eyebrow ?? "Contact"} heading={c.heading ?? "Talk to our team"} sub={c.body} />
          <ul className="mt-8 space-y-4 text-sm">
            {settings.address && <li><div className="font-semibold">Address</div><div className="text-muted-foreground">{settings.address}</div>{settings.mapUrl && <a href={settings.mapUrl} target="_blank" rel="noreferrer" className="text-electric hover:underline">Open in Maps</a>}</li>}
            {settings.phone && <li><div className="font-semibold">Telephone</div><a href={`tel:${settings.phone}`} className="text-muted-foreground">{settings.phone}</a></li>}
            {settings.email && <li><div className="font-semibold">Email</div><a href={`mailto:${settings.email}`} className="text-muted-foreground">{settings.email}</a></li>}
            {settings.hours && <li><div className="font-semibold">Opening hours</div><div className="text-muted-foreground">{settings.hours}</div></li>}
          </ul>
          <Button asChild variant="whatsapp" size="lg" className="mt-8"><a href={waLink(settings.whatsapp, settings.whatsappMessage)} target="_blank" rel="noreferrer">Chat on WhatsApp</a></Button>
        </div>
        <div className="rounded-md border bg-card p-6 shadow-card md:p-8"><InquiryForm /></div>
      </div>
    </section>
  );
}
