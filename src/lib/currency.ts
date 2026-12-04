export type Currency = "USD" | "KZT";

export function formatBudget(amount: string | null, currency: Currency | null | undefined) {
  if (!amount) return null;
  return currency === "KZT" ? `${amount} ₸` : `$${amount}`;
}
