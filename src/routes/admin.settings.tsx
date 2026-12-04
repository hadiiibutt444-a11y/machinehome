import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SingleImage } from "@/components/admin/ImageDrop";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/types";
import type { Json } from "@/integrations/supabase/types";
import { AdminTitle } from "./admin";

export const Route = createFileRoute("/admin/settings")({ component: Settings });

const FIELDS: [keyof SiteSettings, string][] = [
  ["companyName", "Company name"], ["tagline", "Tagline"], ["whatsapp", "WhatsApp number"], ["whatsappMessage", "Default WhatsApp message"],
  ["phone", "Phone"], ["email", "Email"], ["address", "Address"], ["hours", "Business hours"], ["facebook", "Facebook link"],
  ["instagram", "Instagram link"], ["mapUrl", "Google Maps embed link"], ["footerText", "Footer text"], ["copyright", "Copyright text"],
];

function Settings() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "settings"], queryFn: async () => ({ ...DEFAULT_SETTINGS, ...((await supabase.from("site_settings").select("data").eq("id", 1).maybeSingle()).data?.data as object | null ?? {}) }) as SiteSettings });
  const [s, setS] = useState<SiteSettings | null>(null);
  useEffect(() => { if (data) setS(data); }, [data]);
  if (!s) return null;
  const save = async () => {
    const { error } = await supabase.from("site_settings").upsert({ id: 1, data: s as unknown as NonNullable<Json> });
    if (error) return toast.error(error.message);
    toast.success("Settings saved"); qc.invalidateQueries();
  };
  return (
    <div>
      <AdminTitle title="Settings" sub="Company details shown across the website" action={<Button onClick={save}>Save</Button>} />
      <div className="grid gap-4 rounded-md border bg-card p-5 md:grid-cols-2">
        {FIELDS.map(([k, label]) => (
          <label key={k} className="space-y-1 text-sm"><span className="font-medium">{label}</span>
            <Input value={(s[k] as string) ?? ""} onChange={(e) => setS({ ...s, [k]: e.target.value })} />
          </label>
        ))}
        <div className="md:col-span-2"><div className="mb-1 text-sm font-medium">Logo</div><SingleImage folder="branding" value={s.logoUrl} onChange={(u) => setS({ ...s, logoUrl: u })} label="Upload logo" /></div>
      </div>
    </div>
  );
}
