const customers = [
  { name: "PSO", detail: "Pakistan State Oil", className: "customer-pso" },
  { name: "HPE", detail: "Hewlett Packard Enterprise", className: "customer-hpe" },
  { name: "ARAMCO", detail: "", className: "customer-aramco" },
  { name: "Elite Engineering", detail: "", className: "customer-elite" },
  { name: "Diamond Foam", detail: "", className: "customer-diamond" },
  { name: "Daewoo Pakistan", detail: "", className: "customer-daewoo" },
  { name: "Faisal Movers", detail: "", className: "customer-faisal" },
  { name: "Zs Traders", detail: "", className: "customer-zs" },
];

export function TrustedCustomers() {
  return (
    <section className="customer-section border-b bg-card py-14 md:py-20" aria-labelledby="trusted-customers">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div><div className="eyebrow">Strong partnerships. Shared progress.</div><h2 id="trusted-customers" className="mt-3 font-display text-3xl font-extrabold">Our trusted customers</h2></div>
          <span className="text-sm text-muted-foreground">Trusted across industries.</span>
        </div>
        <div className="customer-grid mt-9 grid grid-cols-2 md:grid-cols-4">
          {customers.map((customer) => (
            <div key={customer.name} className="customer-wordmark flex min-h-28 flex-col items-center justify-center gap-2 px-4 py-6 text-center">
              <span className={`font-display text-xl font-extrabold md:text-2xl ${customer.className}`}>{customer.name}</span>
              {customer.detail && <span className="text-[10px] text-muted-foreground">{customer.detail}</span>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}