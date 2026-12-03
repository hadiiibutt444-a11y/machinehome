import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Catalog, PageHero } from "@/components/site/Catalog";
import { categoryQuery } from "@/lib/queries";
import compressorBanner from "@/assets/clean-steel-compressor-banner.jpg";
import autoWorkshopBanner from "@/assets/clean-steel-auto-workshop-banner.jpg";
import partsBanner from "@/assets/clean-steel-parts-banner.jpg";

export const Route = createFileRoute("/categories/$slug")({
  loader: async ({ context, params }) => {
    const cat = await context.queryClient.ensureQueryData(categoryQuery(params.slug));
    if (!cat) throw notFound();
    return { title: cat.seo_title || `${cat.name} — MACHINE HOME`, description: cat.seo_description || cat.description };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: loaderData.title },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.description },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Category not found — MACHINE HOME" }, { name: "robots", content: "noindex" }],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { data: cat } = useSuspenseQuery(categoryQuery(slug));
  if (!cat) return null;
  const isParts = cat.slug.includes("spare-parts");
  const isWorkshop = cat.slug.includes("tyre") || cat.slug.includes("wheel") || cat.slug.includes("lift");
  const image = isParts ? partsBanner : isWorkshop ? autoWorkshopBanner : compressorBanner;
  const imageAlt = isParts
    ? "Compressor spare parts and service tools in a workshop"
    : isWorkshop
      ? "Vehicle lift and tyre-service machinery in a modern workshop"
      : "Industrial air compressor in a modern workshop";
  return (
    <>
      <PageHero eyebrow="Category" title={cat.name} sub={cat.description} image={image} imageAlt={imageAlt} />
      <div className="container-site py-12"><Catalog key={slug} category={slug} /></div>
    </>
  );
}
