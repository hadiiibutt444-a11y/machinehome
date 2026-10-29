import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { bundleQuery } from "@/lib/queries";
import { DEFAULT_SETTINGS } from "@/lib/types";
import { Promo, SpareParts, Why } from "@/components/site/sections";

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
      <SpareParts c={sec("spare_parts")} />
      <Promo c={sec("promo")} settings={settings} />
    </>
  );
}
