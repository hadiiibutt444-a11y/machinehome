export function waNumber(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return "92" + digits.slice(1);
  return digits;
}

export function waLink(number: string, message?: string) {
  const base = `https://wa.me/${waNumber(number)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function productWaMessage(name: string, model?: string | null) {
  return `Hello MACHINE HOME, I am interested in: ${name}${model ? ` (Model: ${model})` : ""}. Please share price and availability.`;
}

export type CartLine = { name: string; model?: string | null; sku?: string | null; qty: number; price?: number | null };

export function cartWaMessage(lines: CartLine[], note?: string) {
  const body = lines
    .map((l, i) => `${i + 1}. ${l.name}${l.model ? ` (Model: ${l.model})` : ""} x ${l.qty}${l.price != null ? ` — Rs. ${l.price.toLocaleString("en-PK")}` : " — price on request"}`)
    .join("\n");
  return `Hello MACHINE HOME, I would like a quotation for:\n${body}${note ? `\n\nNote: ${note}` : ""}`;
}
