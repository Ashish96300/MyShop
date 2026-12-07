export function formatPrice(amount?: number, currency = "INR"): string | undefined {
  if (amount === undefined || !Number.isFinite(amount)) return undefined;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}

export function PriceDisplay({ price, currency = "INR" }: { price?: number; currency?: string }) {
  const formatted = formatPrice(price, currency);
  return <div className="price-display"><span className="price-label">Retail price / pack</span><strong>{formatted ?? "Ask for price"}</strong></div>;
}
