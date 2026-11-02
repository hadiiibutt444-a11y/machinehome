import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AdminTitle } from "./admin";

export const Route = createFileRoute("/admin/inquiries")({ component: Inquiries });

const STATUSES = ["new", "contacted", "closed"];

function Inquiries() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["admin", "inquiries"], queryFn: async () => (await supabase.from("inquiries").select("*").order("created_at", { ascending: false })).data ?? [] });
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["admin"] });
  };
  const del = async (id: string) => {
    if (!confirm("Delete this inquiry?")) return;
    const { error } = await supabase.from("inquiries").delete().eq("id", id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["admin"] });
  };
  return (
    <div>
      <AdminTitle title="Inquiries" sub="Messages and quote requests from customers" />
      <div className="space-y-3">
        {data.length === 0 && <div className="rounded-md border bg-card p-8 text-center text-sm text-muted-foreground">No inquiries yet.</div>}
        {data.map((q) => (
          <div key={q.id} className="rounded-md border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><span className="font-semibold">{q.name}</span> <a className="text-sm underline" href={`tel:${q.phone}`}>{q.phone}</a> {q.email && <span className="text-sm text-muted-foreground">· {q.email}</span>}</div>
              <div className="text-xs text-muted-foreground">{new Date(q.created_at).toLocaleString()} · {q.kind}</div>
            </div>
            {q.subject && <div className="mt-1 text-sm font-medium">{q.subject}</div>}
            <p className="mt-2 whitespace-pre-wrap text-sm">{q.message}</p>
            {Array.isArray(q.items) && q.items.length > 0 && <pre className="mt-2 overflow-x-auto rounded bg-muted p-2 text-xs">{JSON.stringify(q.items, null, 2)}</pre>}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select value={q.status} onChange={(e) => setStatus(q.id, e.target.value)} className="h-8 rounded-md border bg-background px-2 text-sm">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${q.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></Button>
              <Button size="sm" variant="ghost" onClick={() => del(q.id)}>Delete</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
