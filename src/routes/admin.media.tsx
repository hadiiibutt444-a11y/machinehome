import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { SingleImage } from "@/components/admin/ImageDrop";
import { AdminTitle } from "./admin";

export const Route = createFileRoute("/admin/media")({ component: Media });

const FOLDERS = ["library", "products", "categories", "content", "branding"];

function Media() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin", "media"],
    queryFn: async () => {
      const all = await Promise.all(FOLDERS.map(async (f) => {
        const paths = ((await supabase.storage.from("media").list(f, { limit: 200, sortBy: { column: "created_at", order: "desc" } })).data ?? []).filter((x) => x.id).map((x) => `${f}/${x.name}`);
        const previews: { path: string; previewUrl: string }[] = [];
        for (let i = 0; i < paths.length; i += 50) {
          const batch = paths.slice(i, i + 50);
          const { data: signed } = await supabase.storage.from("media").createSignedUrls(batch, 3600);
          previews.push(...batch.map((path, index) => ({ path, previewUrl: signed?.[index]?.signedUrl ?? signed?.[index]?.signedURL ?? `/media/${path}` })));
        }
        return previews;
      }));
      return all.flat();
    },
  });
  const del = async (p: string) => {
    if (!confirm("Delete this image? Pages using it will show a broken image.")) return;
    const { error } = await supabase.storage.from("media").remove([p]);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["admin", "media"] });
  };
  return (
    <div>
      <AdminTitle title="Media library" sub="All uploaded images" />
      <div className="mb-6 max-w-md"><SingleImage folder="library" value={null} onChange={() => qc.invalidateQueries({ queryKey: ["admin", "media"] })} label="Upload new image" /></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {data.map(({ path, previewUrl }) => (
          <div key={path} className="overflow-hidden rounded-md border bg-card">
            <img src={previewUrl} alt="" loading="lazy" className="aspect-square w-full object-cover" />
            <div className="flex gap-1 p-1">
              <Button size="sm" variant="ghost" className="flex-1 text-xs" onClick={() => { navigator.clipboard.writeText(`/media/${path}`); toast.success("Link copied"); }}>Copy link</Button>
              <Button size="sm" variant="ghost" className="text-xs" onClick={() => del(path)}>Delete</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
