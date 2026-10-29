import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { isAdmin } from "@/lib/admin";

export const Route = createFileRoute("/admin_/login")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin sign in — MACHINE HOME" }, { name: "robots", content: "noindex" }] }),
  component: Login,
});

function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setErr(error.message); setBusy(false); return; }
    const r = await isAdmin();
    if (!r.admin) {
      await supabase.auth.signOut();
      setErr("This account does not have administrator access.");
      setBusy(false);
      return;
    }
    nav({ to: "/admin/dashboard", replace: true });
  };

  const forgot = async () => {
    if (!email) { setErr("Enter your email first"); return; }
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setResetSent(true);
  };

  return (
    <div className="grid min-h-screen place-items-center bg-navy px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-md bg-card p-8 shadow-lift">
        <div className="grid h-11 w-11 place-items-center rounded-sm bg-navy text-navy-foreground"><Lock className="h-5 w-5" /></div>
        <h1 className="mt-5 font-display text-2xl font-extrabold">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">MACHINE HOME control panel</p>
        <div className="mt-6 space-y-4">
          <div><Label htmlFor="em">Email</Label><Input id="em" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5" /></div>
          <div><Label htmlFor="pw">Password</Label><Input id="pw" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5" /></div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          {resetSent && <p className="text-sm text-success">If that account exists, a reset link has been sent.</p>}
          <Button type="submit" className="w-full" size="lg" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</Button>
          <button type="button" onClick={forgot} className="w-full text-center text-xs text-muted-foreground hover:text-foreground">Forgot password?</button>
        </div>
        <a href="/" className="mt-6 block text-center text-xs text-muted-foreground hover:text-foreground">← Back to website</a>
      </form>
    </div>
  );
}
