export const business = {
  name: "Apna Pattal Dona Bhandar",
  tagline: "Retail and wholesale product catalogue.",
  whatsappNumber: "", // Add the verified number in international format, without +.
  // Placeholder contact details shown in the footer. Replace with the real ones.
  phone: "+91 00000 00000",
  address: "Shop No. 00, Main Market Road, Your City, State - 000000",
  hours: "Mon - Sat, 10:00 AM - 8:00 PM",
  facebookUrl: "https://www.facebook.com/",
  mapUrl: "https://maps.google.com/",
};

export function getProductEnquiryUrl(productName: string, variantName?: string): string | undefined {
  if (!business.whatsappNumber) return undefined;
  const subject = variantName ? `${productName} — ${variantName}` : productName;
  const message = `Hello, I am interested in ${subject}. Please share the available sizes and pricing.`;
  return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
