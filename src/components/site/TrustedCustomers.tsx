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
    <section className="customer-section border-b bg-card py-10 md:py-12" aria-labelledby="trusted-customers">
      <div className="container-site">
        <h2 id="trusted-customers" className="text-center text-xs font-semibold uppercase text-muted-foreground">Our trusted customers</h2>
        <div className="customer-grid mt-7 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8">
          {customers.map((customer) => (
            <div key={customer.name} className="customer-wordmark flex min-h-16 flex-col items-center justify-center px-2 text-center">
              <span className={`font-display text-base font-bold ${customer.className}`}>{customer.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}