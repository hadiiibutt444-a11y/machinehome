import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import * as Icons from "lucide-react";
import { ArrowRight, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "./ProductCard";
import { ImageBanner } from "./ImageBanner";
import { InquiryForm } from "./InquiryForm";
import { waLink } from "@/lib/whatsapp";
import { getPromotionCountdown } from "@/lib/promotion";
import heroFallback from "@/assets/premium-equipment-showroom.jpg";
import aboutFallback from "@/assets/about.jpg";
import compressorBanner from "@/assets/clean-steel-compressor-banner.jpg";
import { EquipmentIllustration } from "./EquipmentIllustration";
import pistonPhoto from "@/assets/category-piston-compressor.jpg";
import screwPhoto from "@/assets/category-screw-compressor.jpg";
import tyrePhoto from "@/assets/category-tyre-changer.jpg";
import wheelPhoto from "@/assets/category-wheel-balancer.jpg";
import liftPhoto from "@/assets/category-vehicle-lift.jpg";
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
      {heading && <h2 className="section-heading mt-3 font-display text-3xl font-semibold md:text-4xl">{heading}</h2>}
      {sub && <p className="mt-4 leading-relaxed text-muted-foreground">{sub}</p>}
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
    <section className="site-hero relative isolate overflow-hidden text-navy-foreground">
      {list.map((s, idx) => (
        <div key={s.id} className={`absolute inset-0 transition-opacity duration-1000 ${idx === i ? "opacity-100" : "opacity-0"}`} aria-hidden={idx !== i}>
          <img src={s.image_url || heroFallback} alt="" width={1920} height={1088} className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ objectPosition: s.image_position }} />
          <div className="absolute inset-0 -z-10 bg-hero-overlay" style={s.image_url ? { opacity: Math.min(1, Math.max(0, Number(s.overlay) + 0.35)) } : undefined} />
          <div className="hero-content container-site relative flex h-full min-h-[inherit] flex-col justify-center">
            <div className={`max-w-2xl pb-12 ${idx === i ? "animate-fade-up" : ""}`}>
              <div className="hero-brand mb-5">{settings.companyName} — INDUSTRIAL EQUIPMENT</div>
              <h1 className="hero-title font-display">{s.headline}</h1>
              <div className="mt-6 h-px w-24 bg-electric" />
              {s.subtitle && <p className="mt-5 max-w-md text-base leading-relaxed text-steel">{s.subtitle}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {s.primary_label && <Button asChild size="lg" variant="electric"><SmartLink href={s.primary_link} settings={settings}>{s.primary_label} <ArrowRight /></SmartLink></Button>}
                {s.secondary_label && <Button asChild size="lg" variant="onDark"><SmartLink href={s.secondary_link} settings={settings}>{s.secondary_label}</SmartLink></Button>}
              </div>
            </div>
            <div className="hero-caption absolute bottom-7 text-xs font-medium text-steel">Air Compressors <span className="mx-3 text-electric">·</span> Workshop Equipment <span className="mx-3 text-electric">·</span> Industrial Solutions</div>
          </div>
        </div>
      ))}
      {list.length > 1 && (
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
          {list.map((s, idx) => (
            <Button key={s.id} variant="ghost" aria-label={`Slide ${idx + 1}`} onClick={() => setI(idx)} className={`h-2 min-w-0 rounded-none p-0 transition-all ${idx === i ? "w-8 bg-electric" : "w-4 bg-steel/40"}`} />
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
    <section className="relative z-10 -mt-10"><div className="container-site"><div className="rounded-lg border bg-card/90 shadow-card backdrop-blur">
      <div className="grid grid-cols-2 gap-6 p-6 md:grid-cols-4 md:p-8">
        {items.map((t) => (
          <div key={t} className="flex items-center gap-3 text-sm font-semibold"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-electric"><Check className="h-5 w-5" /></span>{t}</div>
        ))}
      </div></div></div>
    </section>
  );
}

export function About({ c }: { c: C }) {
  return (
    <section className="py-20 md:py-28">
      <div className="container-site grid items-center gap-12 md:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="relative pr-5 pb-5">
          <img src={c.image_url || aboutFallback} alt="Workshop equipment" loading="lazy" width={1200} height={1408} className="aspect-[5/4] w-full rounded-lg border object-cover shadow-card" />
          <div className="absolute bottom-0 right-0 bg-electric px-6 py-5 font-display text-sm font-bold text-electric-foreground shadow-electric">MACHINE HOME <span className="mt-1 block font-sans text-xs font-medium">Built for industry.</span></div>
        </div>
        <div>
          <SectionHead eyebrow={c.eyebrow} heading={c.heading} />
          <div className="mt-6 space-y-4 text-muted-foreground">
            {String(c.body ?? "").split(/\n\n+/).map((p: string, i: number) => <p key={i}>{p}</p>)}
          </div>
          {Array.isArray(c.stats) && c.stats.length > 0 && (
            <div className="mt-8 grid grid-cols-3 gap-4 border-t pt-6">
              {c.stats.map((s: C, i: number) => <div key={i}><div className="font-display text-3xl font-extrabold text-electric">{s.value}</div><div className="text-xs text-muted-foreground">{s.label}</div></div>)}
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
    <section className="bg-section-glow py-20 md:py-28">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-6"><SectionHead eyebrow={c?.eyebrow} heading={c?.heading} sub={c?.subheading} /><Button asChild variant="link"><Link to="/products">All equipment <ArrowRight /></Link></Button></div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.filter((x) => x.featured).map((cat) => <CategoryCard key={cat.id} cat={cat} />)}
        </div>
      </div>
    </section>
  );
}

export function CategoryCard({ cat }: { cat: Category }) {
  const photo = cat.image_url || (cat.slug === "air-compressors" ? pistonPhoto : cat.slug === "screw-compressors" ? screwPhoto : cat.slug === "tyre-changers" ? tyrePhoto : cat.slug === "wheel-balancers" ? wheelPhoto : cat.slug === "two-post-lifts" ? liftPhoto : null);
  return (
    <Link to="/categories/$slug" params={{ slug: cat.slug }} className="equipment-category group relative flex flex-col overflow-hidden rounded-md border bg-card text-card-foreground transition-all hover:-translate-y-1 hover:shadow-card">
      {photo ? (
        <div className="photo-stage aspect-[4/3]"><img src={photo} alt={cat.name} loading="lazy" width={1024} height={768} className="category-photo h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105" /></div>
      ) : (
        <div className="aspect-[4/3] bg-muted/70 p-6 transition-transform duration-500 group-hover:scale-105"><EquipmentIllustration slug={cat.slug} /></div>
      )}
      <div className="relative flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold">{cat.name}</h3>
        {cat.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{cat.description}</p>}
        <span className="mt-auto inline-flex items-center justify-between gap-1 pt-5 text-xs font-semibold text-electric">Explore Products <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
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
          <div className="mt-10 flex flex-col items-start justify-between gap-5 border-y py-10 md:flex-row md:items-center"><p className="max-w-lg text-muted-foreground">Our catalog is being updated. Contact us on WhatsApp for current availability.</p><Button asChild variant="outline"><Link to="/contact">Enquire about equipment <ArrowRight /></Link></Button></div>
        )}
      </div>
    </section>
  );
}

export function Why({ c }: { c: C }) {
  const items: C[] = c.items ?? [];
  return (
    <section className="bg-navy bg-section-glow py-20 text-navy-foreground md:py-28">
      <div className="container-site">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} sub={c.subheading} />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => {
            const Icon = ((Icons as unknown as Record<string, Icons.LucideIcon>)[it.icon] ?? Icons.ShieldCheck);
            return (
              <div key={i} className="group rounded-lg border bg-card/60 p-7 transition-all hover:-translate-y-1 hover:shadow-lift">
                <span className="grid h-12 w-12 place-items-center rounded-md bg-accent text-electric transition-colors group-hover:bg-electric group-hover:text-electric-foreground"><Icon className="h-6 w-6" /></span>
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
      <div className="container-site grid items-center gap-8 rounded-lg border bg-card bg-section-glow p-8 shadow-card md:grid-cols-[1fr_auto] md:p-12">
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
    <section className="bg-section-glow py-20 md:py-28">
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
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const saleEndAt = typeof c.sale_end_at === "string" ? c.sale_end_at : "";
  const countdown = now === null ? null : getPromotionCountdown(saleEndAt, now);
  const offerText = typeof c.offer_text === "string" ? c.offer_text.trim() : "";
  const image = typeof c.image_url === "string" && c.image_url.trim() ? c.image_url : compressorBanner;
  const title = typeof c.heading === "string" ? c.heading : "Workshop equipment offers";
  const description = typeof c.body === "string" ? c.body : undefined;

  return (
    <ImageBanner
      image={image}
      alt="Industrial air compressor and air receiver in a professional workshop"
      eyebrow="Workshop offers"
      title={title}
      description={description}
      variant="feature"
      footer={(
        <div className="mt-6 flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col items-start gap-4">
            {countdown && (
              <div className="flex flex-wrap items-center gap-3">
                {offerText && <span className="rounded-sm bg-electric px-3 py-2 text-sm font-bold text-electric-foreground">{offerText}</span>}
                <div role="timer" aria-live="off" aria-label={`Offer ends in ${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, and ${countdown.seconds} seconds`} className="flex gap-2 text-center">
                  {([['Days', countdown.days], ['Hours', countdown.hours], ['Minutes', countdown.minutes], ['Seconds', countdown.seconds]] as const).map(([label, value]) => (
                    <div key={label} className="min-w-14 rounded-sm border border-navy-foreground/25 bg-navy/35 px-2 py-1.5">
                      <div className="font-display text-lg font-bold tabular-nums">{String(value).padStart(2, "0")}</div>
                      <div className="text-[10px] uppercase tracking-wide text-navy-muted">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              {typeof c.cta_label === "string" && c.cta_label && <Button asChild size="lg" variant="electric"><SmartLink href={typeof c.cta_link === "string" ? c.cta_link : "/contact"} settings={settings}>{c.cta_label}</SmartLink></Button>}
              <Button asChild size="lg" variant="onDark"><a href={waLink(settings.whatsapp, settings.whatsappMessage)} target="_blank" rel="noreferrer">WhatsApp us</a></Button>
            </div>
          </div>
        </div>
      )}
    />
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
        <div className="border-t pt-6 md:border-t-0 md:border-l md:pl-12 md:pt-0"><InquiryForm /></div>
      </div>
    </section>
  );
}
