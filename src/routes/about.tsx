import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { bundleQuery } from "@/lib/queries";
import { About, CategoryGrid, Why } from "@/components/site/sections";
import { PageHero } from "@/components/site/Catalog";
import autoWorkshopBanner from "@/assets/clean-steel-auto-workshop-banner.jpg";

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bundleQuery()),
  head: () => ({
    meta: [
      { title: "About Us — MACHINE HOME" },
      { name: "description", content: "MACHINE HOME supplies workshop and industrial equipment to businesses across Pakistan from Lahore." },
      { property: "og:title", content: "About MACHINE HOME" },
      { property: "og:description", content: "Built for performance. Trusted for quality." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { data } = useSuspenseQuery(bundleQuery());
  const sec = (k: string) => (data.sections.find((s) => s.key === k)?.content ?? {}) as Record<string, unknown>;
  return (
    <>
      <PageHero eyebrow="About us" title="About MACHINE HOME" image={autoWorkshopBanner} imageAlt="Professional automotive workshop with blue vehicle lifts and tyre-service equipment" />
      <About c={sec("about")} />
      <Why c={sec("why")} />
      <CategoryGrid categories={data.categories} c={sec("categories")} />
    </>
  );
}
