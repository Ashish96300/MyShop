export const business = {
  name: "Apna Pattal Dona Bhandar",
  tagline: "Retail and wholesale product catalogue.",
  whatsappNumber: "919630046817", // Add the verified number in international format, without +.
  // Placeholder contact details shown in the footer. Replace with the real ones.
  phone: "+91 9926789817 , +91 9630046817",
  address: "Shop No. 00, Main Market Road, Your City, State - 000000",
  hours: "Sun - Sat, 9:00 AM - 9:30 PM",
  facebookUrl: "https://www.facebook.com/",
  mapUrl: "https://maps.app.goo.gl/r581uvTyFSQCX3d87/",
};


export function getProductEnquiryUrl(
  productName: string,
  variantName?: string,
  productUrl?: string,
  imageUrl?: string,
): string | undefined {
  if (!business.whatsappNumber) return undefined;

  const subject = variantName
    ? `${productName} — ${variantName}`
    : productName;

  const message = [
    `Hello, I am interested in ${subject}.`,
    `Please share the available sizes and pricing.`,
    productUrl ? `\nProduct link: ${productUrl}` : "",
    imageUrl ? `Product image: ${imageUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
