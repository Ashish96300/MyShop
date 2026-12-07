export const business = {
  name: "Apna Pattal Dona Bhandar",
  tagline: "Retail and wholesale product catalogue.",
  whatsappNumber: "", // Add the verified number in international format, without +.
};

export function getProductEnquiryUrl(productName: string, variantName?: string): string | undefined {
  if (!business.whatsappNumber) return undefined;
  const subject = variantName ? `${productName} — ${variantName}` : productName;
  const message = `Hello, I am interested in ${subject}. Please share the available sizes and pricing.`;
  return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
