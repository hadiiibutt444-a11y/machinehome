import { createFileRoute } from "@tanstack/react-router";
import { Catalog, PageHero } from "@/components/site/Catalog";
import partsBanner from "@/assets/clean-steel-parts-banner.jpg";

export const Route = createFileRoute("/spare-parts")({
  head: () => ({
    meta: [
      { title: "Compressor Spare Parts — MACHINE HOME" },
      { name: "description", content: "Spare parts for air and screw compressors and after-sales support from MACHINE HOME, Lahore." },
      { property: "og:title", content: "Compressor Spare Parts — MACHINE HOME" },
      { property: "og:description", content: "Spare parts and after-sales support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <>
      <PageHero eyebrow="After-sales" title="Spare Parts & Support" sub="Tell us your machine's model and we'll help you find the right part." image={partsBanner} imageAlt="Compressor filters, fittings and service tools arranged in a workshop" />
      <div className="container-site py-12"><Catalog category="compressor-spare-parts" /></div>
    </>
  ),
});
