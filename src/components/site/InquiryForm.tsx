import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { submitInquiry } from "@/lib/site.functions";
import type { CartLine } from "@/lib/whatsapp";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  phone: z.string().trim().min(7, "Enter a valid phone / WhatsApp number").max(30).regex(/^[+\d\s()-]+$/, "Digits only"),
  email: z.string().trim().email("Invalid email").max(200).optional().or(z.literal("")),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().max(4000).optional(),
  website: z.string().optional(),
});
type Values = z.infer<typeof schema>;

export function InquiryForm({ kind = "contact", items, onSent, defaultSubject }: { kind?: "contact" | "quote"; items?: CartLine[]; onSent?: () => void; defaultSubject?: string }) {
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { register, handleSubmit, formState, reset } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { subject: defaultSubject } });

  const onSubmit = async (v: Values) => {
    setErr(null);
    try {
      await submitInquiry({ data: { kind, ...v, website: v.website || undefined, items } });
      setDone(true);
      reset();
      onSent?.();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  if (done)
    return (
      <div className="flex flex-col items-start gap-3 rounded-md border bg-card p-6">
        <CheckCircle2 className="h-8 w-8 text-success" />
        <div className="font-display text-lg font-bold">Thank you — your inquiry has been received.</div>
        <p className="text-sm text-muted-foreground">Our team will contact you shortly on the number you provided.</p>
        <Button variant="outline" size="sm" onClick={() => setDone(false)}>Send another</Button>
      </div>
    );

  const E = ({ k }: { k: keyof Values }) => (formState.errors[k] ? <p className="mt-1 text-xs text-destructive">{String(formState.errors[k]?.message)}</p> : null);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...register("website")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="iq-name">Full name *</Label><Input id="iq-name" className="mt-1.5" {...register("name")} /><E k="name" /></div>
        <div><Label htmlFor="iq-phone">Phone / WhatsApp *</Label><Input id="iq-phone" inputMode="tel" className="mt-1.5" {...register("phone")} /><E k="phone" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="iq-email">Email (optional)</Label><Input id="iq-email" type="email" className="mt-1.5" {...register("email")} /><E k="email" /></div>
        <div><Label htmlFor="iq-subject">Subject</Label><Input id="iq-subject" className="mt-1.5" {...register("subject")} /></div>
      </div>
      <div><Label htmlFor="iq-msg">Message</Label><Textarea id="iq-msg" rows={4} className="mt-1.5" {...register("message")} /></div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button type="submit" size="lg" variant="electric" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Sending..." : kind === "quote" ? "Send Quote Request" : "Send Inquiry"}
      </Button>
    </form>
  );
}
