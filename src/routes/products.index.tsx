import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Catalog, PageHero } from "@/components/site/Catalog";
import { settingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/products/")({
  head: () => ({
    meta: [
      { title: "Products — MACHINE HOME" },
      { name: "description", content: "Browse air compressors, tyre changers, wheel balancers, lifts, generators and spare parts from MACHINE HOME." },
      { property: "og:title", content: "Products — MACHINE HOME" },
      { property: "og:description", content: "Workshop and industrial equipment catalog." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Products,
});

function Products() {
  const { data } = useQuery(settingsQuery());
  return (
    <>
      <PageHero eyebrow="Catalog" title="All Products" sub="Workshop and industrial equipment. Many machines are priced on request — send us an inquiry for a quotation." />
      <div className="container-site py-12"><Catalog categories={data?.categories ?? []} /></div>
    </>
  );
}
