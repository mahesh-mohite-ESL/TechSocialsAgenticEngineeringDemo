const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

/** Format whole paise as rupees, e.g. 149900 -> "₹1,499.00". */
export function formatPrice(paise: number): string {
  return rupees.format(paise / 100);
}

/** Parse a rupee amount typed by a person ("1499" or "1,499.50") into whole paise. */
export function parseRupees(input: string): number | null {
  const cleaned = input.replace(/[₹,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}
