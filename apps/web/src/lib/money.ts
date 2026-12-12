const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

/** 123456 → "$1,234.56", -1230 → "−$12.30" (a real minus sign, which lines up with digits). */
export function formatCents(cents: number) {
  return cad.format(cents / 100).replace("-", "−");
}
