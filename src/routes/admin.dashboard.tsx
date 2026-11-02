import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminTitle } from "./admin";

export const Route = createFileRoute("/admin/dashboard")({ component: Dashboard });

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const c = (t: "products" | "categories" | "inquiries") => supabase.from(t).select("id", { count: "exact", head: true });
      const [p, cat, inq, nw] = await Promise.all([c("products"), c("categories"), c("inquiries"), supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new")]);
      return { products: p.count ?? 0, categories: cat.count ?? 0, inquiries: inq.count ?? 0, fresh: nw.count ?? 0 };
    },
  });
  const cards = [
    { label: "Products", v: data?.products, to: "/admin/products" },
    { label: "Categories", v: data?.categories, to: "/admin/categories" },
    { label: "All inquiries", v: data?.inquiries, to: "/admin/inquiries" },
    { label: "New inquiries", v: data?.fresh, to: "/admin/inquiries" },
  ] as const;
  return (
    <div>
      <AdminTitle title="Dashboard" sub="Overview of your website" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="rounded-md border bg-card p-5 shadow-card hover:shadow-lift">
            <div className="text-sm text-muted-foreground">{c.label}</div>
            <div className="mt-2 font-display text-3xl font-extrabold">{c.v ?? "—"}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
