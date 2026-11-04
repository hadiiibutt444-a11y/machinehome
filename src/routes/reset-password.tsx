import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Reset password — MACHINE HOME" }, { name: "description", content: "Set a new admin password." }, { property: "og:title", content: "Reset password — MACHINE HOME" }, { property: "og:description", content: "Set a new MACHINE HOME admin password." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Reset,
});

function Reset() {
  const nav = useNavigate();
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="container-site grid min-h-[60vh] place-items-center py-16">
      <form
        className="w-full max-w-sm space-y-4 rounded-md border bg-card p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase.auth.updateUser({ password: pw });
          if (error) return setMsg(error.message);
          nav({ to: "/admin/dashboard" });
        }}
      >
        <h1 className="font-display text-2xl font-bold">Set a new password</h1>
        <div><Label htmlFor="np">New password</Label><Input id="np" type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} className="mt-1.5" /></div>
        {msg && <p className="text-sm text-destructive">{msg}</p>}
        <Button type="submit" className="w-full">Update password</Button>
      </form>
    </div>
  );
}
