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
  const loop = [...customers, ...customers];
  return (
    <section className="customer-section border-y bg-navy py-12 md:py-16" aria-labelledby="trusted-customers">
      <div className="container-site">
        <div className="text-center">
          <div className="eyebrow justify-center">Trusted by industry leaders</div>
          <h2 id="trusted-customers" className="mt-3 font-display text-2xl font-bold md:text-3xl">Our <span className="text-electric-gradient">trusted customers</span></h2>
        </div>
      </div>
      <div className="customer-marquee mt-10 overflow-hidden">
        <ul className="customer-track flex w-max gap-4">
          {loop.map((customer, i) => (
            <li key={i} aria-hidden={i >= customers.length} className="customer-wordmark flex h-20 min-w-48 items-center justify-center rounded-lg border bg-card px-8">
              <span className={`font-display text-lg font-extrabold tracking-wide ${customer.className}`}>{customer.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
