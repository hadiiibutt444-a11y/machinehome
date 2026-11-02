import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SingleImage } from "@/components/admin/ImageDrop";
import { slugify, type Category } from "@/lib/types";
import { AdminTitle } from "./admin";

export const Route = createFileRoute("/admin/categories")({ component: Categories });

type Draft = Partial<Category> & { name: string };

function Categories() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["admin", "categories"], queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [] });
  const [edit, setEdit] = useState<Draft | null>(null);
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["bundle"] }); qc.invalidateQueries({ queryKey: ["settings"] }); };

  const save = async () => {
    if (!edit?.name.trim()) return toast.error("Name is required");
    const row = { name: edit.name, slug: edit.slug || slugify(edit.name), description: edit.description ?? "", image_url: edit.image_url ?? null, active: edit.active ?? true, featured: edit.featured ?? false, sort_order: Number(edit.sort_order ?? 0) };
    const { error } = edit.id ? await supabase.from("categories").update(row).eq("id", edit.id) : await supabase.from("categories").insert(row);
    if (error) return toast.error(error.message);
    toast.success("Saved"); setEdit(null); refresh();
  };
  const del = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
  };

  return (
    <div>
      <AdminTitle title="Categories" action={<Button onClick={() => setEdit({ name: "", active: true })}>Add category</Button>} />
      <div className="divide-y rounded-md border bg-card">
        {data.length === 0 && <div className="p-8 text-center text-sm text-muted-foreground">No categories yet.</div>}
        {data.map((c) => (
          <div key={c.id} className="flex items-center gap-3 p-3">
            {c.image_url ? <img src={c.image_url} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-muted" />}
            <div className="flex-1"><div className="font-semibold">{c.name}</div><div className="text-xs text-muted-foreground">/{c.slug} {c.active ? "" : "· hidden"}</div></div>
            <Button variant="outline" size="sm" onClick={() => setEdit(c)}>Edit</Button>
            <Button variant="ghost" size="sm" onClick={() => del(c.id)}>Delete</Button>
          </div>
        ))}
      </div>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{edit?.id ? "Edit category" : "New category"}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-3">
              <Input placeholder="Name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              <Input placeholder="Slug (auto)" value={edit.slug ?? ""} onChange={(e) => setEdit({ ...edit, slug: slugify(e.target.value) })} />
              <Textarea placeholder="Description" value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
              <Input type="number" placeholder="Sort order" value={edit.sort_order ?? 0} onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })} />
              <SingleImage folder="categories" value={edit.image_url} onChange={(u) => setEdit({ ...edit, image_url: u })} />
              <label className="flex items-center gap-2 text-sm"><Switch checked={edit.active ?? true} onCheckedChange={(v) => setEdit({ ...edit, active: v })} /> Visible</label>
              <label className="flex items-center gap-2 text-sm"><Switch checked={edit.featured ?? false} onCheckedChange={(v) => setEdit({ ...edit, featured: v })} /> Featured on homepage</label>
              <Button className="w-full" onClick={save}>Save</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
