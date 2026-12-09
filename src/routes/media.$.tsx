import { createFileRoute } from "@tanstack/react-router";
import { isSafeMediaPath } from "@/lib/media-path";

// Serves only media files referenced by website content.
export const Route = createFileRoute("/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!isSafeMediaPath(path)) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: referenced, error: referenceError } = await supabaseAdmin.rpc("is_public_media_path", { _path: path });
        if (referenceError || !referenced) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });

        const { data, error } = await supabaseAdmin.storage.from("media").download(path);
        if (error || !data) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
        return new Response(data, {
          headers: {
            "content-type": data.type || "application/octet-stream",
            "cache-control": "public, max-age=300",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
