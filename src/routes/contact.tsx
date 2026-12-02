import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { bundleQuery } from "@/lib/queries";
import { DEFAULT_SETTINGS } from "@/lib/types";
import { ContactBlock } from "@/components/site/sections";
import { PageHero } from "@/components/site/Catalog";
import autoWorkshopBanner from "@/assets/clean-steel-auto-workshop-banner.jpg";

export const Route = createFileRoute("/contact")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bundleQuery()),
  head: () => ({
    meta: [
      { title: "Contact — MACHINE HOME, Lahore" },
      { name: "description", content: "Contact MACHINE HOME at 91-Nishtar Road, Australia Chowk, Lahore or on WhatsApp 0308-4278833." },
      { property: "og:title", content: "Contact MACHINE HOME" },
      { property: "og:description", content: "Send an inquiry or message us on WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { data } = useSuspenseQuery(bundleQuery());
  const settings = { ...DEFAULT_SETTINGS, ...data.settings };
  const c = (data.sections.find((s) => s.key === "contact")?.content ?? {}) as Record<string, unknown>;
  const q = encodeURIComponent(settings.address ?? "");
  return (
    <>
      <PageHero eyebrow="Contact" title="Get in touch" sub="Questions, quotations or spare parts — we're here to help." image={autoWorkshopBanner} imageAlt="A clean modern vehicle service workshop" />
      <ContactBlock c={c} settings={settings} />
      {settings.address && (
        <div className="container-site pb-20">
          <iframe title="Map" src={`https://www.google.com/maps?q=${q}&output=embed`} className="h-80 w-full rounded-md border" loading="lazy" />
        </div>
      )}
    </>
  );
}
