import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { bundleQuery } from "@/lib/queries";
import { DEFAULT_SETTINGS } from "@/lib/types";
import { Promo, SpareParts, Why } from "@/components/site/sections";
import { ImageBanner } from "@/components/site/ImageBanner";
import autoWorkshopBanner from "@/assets/clean-steel-auto-workshop-banner.jpg";

export const Route = createFileRoute("/why-choose-us")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bundleQuery()),
  head: () => ({
    meta: [
      { title: "Why Choose Us — MACHINE HOME" },
      { name: "description", content: "Quality-focused equipment, workshop expertise, nationwide supply and responsive support." },
      { property: "og:title", content: "Why Choose MACHINE HOME" },
      { property: "og:description", content: "A partner for professional workshops." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WhyPage,
});

function WhyPage() {
  const { data } = useSuspenseQuery(bundleQuery());
  const sec = (k: string) => (data.sections.find((s) => s.key === k)?.content ?? {}) as Record<string, unknown>;
  const settings = { ...DEFAULT_SETTINGS, ...data.settings };
  return (
    <>
      <Why c={sec("why")} />
      <ImageBanner
        image={autoWorkshopBanner}
        alt="Vehicle service workshop with professional lifts and tyre equipment"
        eyebrow="Workshop equipment"
        title="The right setup for demanding service bays"
        description="Explore equipment for vehicle lifting, tyre service and compressed air systems."
        cta={{ label: "Browse equipment", href: "/products" }}
        variant="feature"
      />
      <SpareParts c={sec("spare_parts")} />
      <Promo c={sec("promo")} settings={settings} />
    </>
  );
}
