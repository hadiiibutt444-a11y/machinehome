import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { bundleQuery } from "@/lib/queries";
import { DEFAULT_SETTINGS } from "@/lib/types";
import { TrustedCustomers } from "@/components/site/TrustedCustomers";
import { ImageBanner } from "@/components/site/ImageBanner";
import { About, CategoryGrid, ContactBlock, Featured, Hero, Promo, SpareParts, Testimonials, Trust, Why } from "@/components/site/sections";
import autoWorkshopBanner from "@/assets/clean-steel-auto-workshop-banner.jpg";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bundleQuery()),
  head: () => ({
    meta: [
      { title: "MACHINE HOME — Air Compressors & Workshop Equipment in Pakistan" },
      { name: "description", content: "Premium air compressors, tyre changers, wheel balancers, lifts and industrial equipment supplied nationwide across Pakistan from Lahore." },
      { property: "og:title", content: "MACHINE HOME — Powering Workshops. Delivering Performance." },
      { property: "og:description", content: "Premium air compressors, workshop equipment and industrial solutions across Pakistan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(bundleQuery());
  const settings = { ...DEFAULT_SETTINGS, ...data.settings };
  return (
    <>
      <Hero slides={data.slides} settings={settings} />
      <TrustedCustomers />
      <ImageBanner
        image={autoWorkshopBanner}
        alt="Modern service workshop with blue vehicle lifts and tyre equipment"
        eyebrow="Workshop solutions"
        title="Equip your workshop for every job"
        description="Explore professional lifts, compressors and tyre-service equipment for busy service bays."
        cta={{ label: "Explore equipment", href: "/products" }}
        variant="feature"
      />
      {data.sections.filter((s) => s.enabled).map((s) => {
        const c = (s.content ?? {}) as Record<string, unknown>;
        switch (s.key) {
          case "trust": return <Trust key={s.key} c={c} />;
          case "about": return <About key={s.key} c={c} />;
          case "categories": return <CategoryGrid key={s.key} categories={data.categories} c={c} />;
          case "featured": return <Featured key={s.key} products={data.featured} c={c} />;
          case "why": return <Why key={s.key} c={c} />;
          case "spare_parts": return <SpareParts key={s.key} c={c} />;
          case "testimonials": return <Testimonials key={s.key} items={data.testimonials} c={c} />;
          case "promo": return <Promo key={s.key} c={c} settings={settings} />;
          case "contact": return <ContactBlock key={s.key} c={c} settings={settings} />;
          default: return null;
        }
      })}
    </>
  );
}
