import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SingleImage } from "@/components/admin/ImageDrop";
import type { HeroSlide, SectionRow, Testimonial } from "@/lib/types";
import type { Json } from "@/integrations/supabase/types";
import { AdminTitle } from "./admin";

export const Route = createFileRoute("/admin/content")({ component: Content });

function useRefresh() {
  const qc = useQueryClient();
  return () => { qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["bundle"] }); };
}

function Content() {
  return (
    <div>
      <AdminTitle title="Website content" sub="Homepage sections, slider and testimonials" />
      <Tabs defaultValue="sections">
        <TabsList><TabsTrigger value="sections">Sections</TabsTrigger><TabsTrigger value="slides">Hero slider</TabsTrigger><TabsTrigger value="reviews">Testimonials</TabsTrigger></TabsList>
        <TabsContent value="sections"><Sections /></TabsContent>
        <TabsContent value="slides"><Slides /></TabsContent>
        <TabsContent value="reviews"><Reviews /></TabsContent>
      </Tabs>
    </div>
  );
}

function SectionEditor({ s }: { s: SectionRow }) {
  const refresh = useRefresh();
  const [c, setC] = useState<Record<string, unknown>>((s.content as Record<string, unknown>) ?? {});
  const [enabled, setEnabled] = useState(s.enabled);
  const [order, setOrder] = useState(s.sort_order);
  const save = async () => {
    const { error } = await supabase.from("homepage_sections").update({ content: c as unknown as NonNullable<Json>, enabled, sort_order: order }).eq("key", s.key);
    if (error) toast.error(error.message); else { toast.success("Saved"); refresh(); }
  };
  return (
    <div className="space-y-3 rounded-md border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-display font-bold">{s.label}</div>
        <div className="flex items-center gap-3 text-sm">
          <label className="flex items-center gap-2"><Switch checked={enabled} onCheckedChange={setEnabled} /> Show</label>
          <Input type="number" className="h-8 w-20" value={order} onChange={(e) => setOrder(Number(e.target.value))} aria-label="Order" />
        </div>
      </div>
      {s.key === "promo" && (
        <div className="space-y-4 rounded-md border bg-muted/40 p-4">
          <div>
            <div className="mb-2 text-sm font-semibold">Promotion banner image</div>
            <SingleImage folder="content" value={typeof c.image_url === "string" ? c.image_url : null} onChange={(url) => setC({ ...c, image_url: url })} label="Choose banner image" />
          </div>
          <label className="block space-y-1 text-sm"><span className="font-medium">Offer text (optional)</span><Input value={typeof c.offer_text === "string" ? c.offer_text : ""} onChange={(e) => setC({ ...c, offer_text: e.target.value })} placeholder="Enter your confirmed offer" /></label>
          <label className="block space-y-1 text-sm"><span className="font-medium">Sale ends (Pakistan time)</span><Input type="datetime-local" value={typeof c.sale_end_at === "string" ? c.sale_end_at : ""} onChange={(e) => setC({ ...c, sale_end_at: e.target.value })} /></label>
          <p className="text-xs text-muted-foreground">The countdown and offer text appear only while a valid sale deadline is in the future. Leave the date empty to hide them.</p>
        </div>
      )}
      {Object.entries(c).filter(([k]) => !(s.key === "promo" && ["image_url", "offer_text", "sale_end_at"].includes(k))).map(([k, v]) => (
        <label key={k} className="block space-y-1 text-sm"><span className="font-medium capitalize">{k.replace(/_/g, " ")}</span>
          {k === "image_url" ? <SingleImage folder="content" value={v as string | null} onChange={(u) => setC({ ...c, [k]: u })} />
            : typeof v === "string" ? (v.length > 80 || k === "body" ? <Textarea rows={4} value={v} onChange={(e) => setC({ ...c, [k]: e.target.value })} /> : <Input value={v} onChange={(e) => setC({ ...c, [k]: e.target.value })} />)
            : <JsonField value={v} onChange={(nv) => setC({ ...c, [k]: nv })} />}
        </label>
      ))}
      <Button size="sm" onClick={save}>Save section</Button>
    </div>
  );
}

function JsonField({ value, onChange }: { value: unknown; onChange: (v: unknown) => void }) {
  const [t, setT] = useState(JSON.stringify(value, null, 2));
  const [bad, setBad] = useState(false);
  return <Textarea rows={6} className={`font-mono text-xs ${bad ? "border-destructive" : ""}`} value={t} onChange={(e) => { setT(e.target.value); try { onChange(JSON.parse(e.target.value)); setBad(false); } catch { setBad(true); } }} />;
}

function Sections() {
  const { data = [] } = useQuery({ queryKey: ["admin", "sections"], queryFn: async () => (await supabase.from("homepage_sections").select("*").order("sort_order")).data ?? [] });
  return <div className="space-y-4">{data.map((s) => <SectionEditor key={s.key + s.updated_at} s={s} />)}</div>;
}

function Slides() {
  const refresh = useRefresh();
  const { data = [] } = useQuery({ queryKey: ["admin", "slides"], queryFn: async () => (await supabase.from("hero_slides").select("*").order("sort_order")).data ?? [] });
  const add = async () => { const { error } = await supabase.from("hero_slides").insert({ headline: "New slide", subtitle: "", sort_order: data.length }); if (error) toast.error(error.message); else refresh(); };
  return <div className="space-y-4">{data.map((s) => <SlideEditor key={s.id + s.updated_at} s={s} />)}<Button onClick={add}>Add slide</Button></div>;
}

function SlideEditor({ s }: { s: HeroSlide }) {
  const refresh = useRefresh();
  const [d, setD] = useState(s);
  const f = (k: keyof HeroSlide) => <Input placeholder={k.replace(/_/g, " ")} value={(d[k] as string) ?? ""} onChange={(e) => setD({ ...d, [k]: e.target.value })} />;
  const save = async () => { const { id, created_at, updated_at, ...row } = d; void created_at; void updated_at; const { error } = await supabase.from("hero_slides").update(row).eq("id", id); if (error) toast.error(error.message); else { toast.success("Saved"); refresh(); } };
  const del = async () => { if (!confirm("Delete slide?")) return; await supabase.from("hero_slides").delete().eq("id", s.id); refresh(); };
  return (
    <div className="grid gap-3 rounded-md border bg-card p-4 md:grid-cols-2">
      {f("headline")}{f("subtitle")}{f("primary_label")}{f("primary_link")}{f("secondary_label")}{f("secondary_link")}
      <div className="md:col-span-2"><SingleImage folder="content" value={d.image_url} onChange={(u) => setD({ ...d, image_url: u })} /></div>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <label className="flex items-center gap-2 text-sm"><Switch checked={d.active} onCheckedChange={(v) => setD({ ...d, active: v })} /> Active</label>
        <Input type="number" className="w-20" value={d.sort_order} onChange={(e) => setD({ ...d, sort_order: Number(e.target.value) })} aria-label="Order" />
        <Button size="sm" onClick={save}>Save</Button><Button size="sm" variant="ghost" onClick={del}>Delete</Button>
      </div>
    </div>
  );
}

function Reviews() {
  const refresh = useRefresh();
  const { data = [] } = useQuery({ queryKey: ["admin", "reviews"], queryFn: async () => (await supabase.from("testimonials").select("*").order("sort_order")).data ?? [] });
  const add = async () => { const { error } = await supabase.from("testimonials").insert({ name: "Customer name", text: "", published: false, sort_order: data.length }); if (error) toast.error(error.message); else refresh(); };
  return <div className="space-y-4">{data.map((t) => <ReviewEditor key={t.id} t={t} />)}<Button onClick={add}>Add testimonial</Button></div>;
}

function ReviewEditor({ t }: { t: Testimonial }) {
  const refresh = useRefresh();
  const [d, setD] = useState(t);
  const save = async () => { const { id, created_at, ...row } = d; void created_at; const { error } = await supabase.from("testimonials").update(row).eq("id", id); if (error) toast.error(error.message); else { toast.success("Saved"); refresh(); } };
  const del = async () => { if (!confirm("Delete testimonial?")) return; await supabase.from("testimonials").delete().eq("id", t.id); refresh(); };
  return (
    <div className="grid gap-3 rounded-md border bg-card p-4 md:grid-cols-2">
      <Input placeholder="Name" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} />
      <Input placeholder="Company" value={d.company ?? ""} onChange={(e) => setD({ ...d, company: e.target.value })} />
      <Textarea className="md:col-span-2" placeholder="Review text" value={d.text} onChange={(e) => setD({ ...d, text: e.target.value })} />
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <Input type="number" min={1} max={5} className="w-24" placeholder="Rating" value={d.rating ?? ""} onChange={(e) => setD({ ...d, rating: e.target.value ? Number(e.target.value) : null })} aria-label="Rating" />
        <label className="flex items-center gap-2 text-sm"><Switch checked={d.published} onCheckedChange={(v) => setD({ ...d, published: v })} /> Published</label>
        <Button size="sm" onClick={save}>Save</Button><Button size="sm" variant="ghost" onClick={del}>Delete</Button>
      </div>
    </div>
  );
}
