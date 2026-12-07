import type { AttributeDefinition, Category } from "./types.ts";

const attr = (key: string, label: string, type: AttributeDefinition["type"], appliesTo: AttributeDefinition["appliesTo"], displayOrder: number, options?: string[], unit?: string): AttributeDefinition => ({
  key, label, type, appliesTo, displayOrder, options, unit, filterable: true, required: false,
});

export const categories: Category[] = [
  { id: "cat-glasses", name: "Glasses & Cups", slug: "glasses", description: "Disposable cups for tea, water and service.", displayOrder: 1, isActive: true, attributes: [
    attr("material", "Material", "select", "product", 1, ["Paper", "Plastic", "Ripple paper"]), attr("capacityMl", "Capacity", "range", "variant", 2, undefined, "ml"), attr("glassType", "Cup type", "select", "product", 3, ["Tea cup", "Water glass", "Ripple cup"]), attr("lidIncluded", "Lid included", "boolean", "variant", 4), attr("colour", "Colour", "select", "product", 5, ["White", "Brown", "Clear"]),
  ] },
  { id: "cat-plates", name: "Plates", slug: "plates", description: "Disposable plates for serving and gatherings.", displayOrder: 2, isActive: true, attributes: [
    attr("material", "Material", "select", "product", 1, ["Paper", "Areca leaf", "Plastic"]), attr("diameterIn", "Diameter", "range", "variant", 2, undefined, "in"), attr("shape", "Shape", "select", "product", 3, ["Round", "Square", "Compartment"]), attr("compartments", "Compartments", "number", "variant", 4), attr("colour", "Colour", "select", "product", 5, ["White", "Natural", "Printed"]),
  ] },
  { id: "cat-dona-pattal", name: "Dona & Pattal", slug: "dona-pattal", description: "Traditional dona and pattal for serving.", displayOrder: 3, isActive: true, attributes: [
    attr("material", "Material", "select", "product", 1, ["Paper", "Sal leaf", "Areca leaf"]), attr("sizeIn", "Size", "range", "variant", 2, undefined, "in"), attr("shape", "Shape", "select", "product", 3, ["Round bowl", "Leaf plate"]), attr("capacityMl", "Capacity", "number", "variant", 4, undefined, "ml"),
  ] },
  { id: "cat-mithai-boxes", name: "Mithai Boxes", slug: "mithai-boxes", description: "Boxes for sweets, gifting and takeaway.", displayOrder: 4, isActive: true, attributes: [
    attr("material", "Material", "select", "product", 1, ["Paperboard", "Kraft paper", "Plastic"]), attr("lengthCm", "Length", "number", "variant", 2, undefined, "cm"), attr("widthCm", "Width", "number", "variant", 3, undefined, "cm"), attr("heightCm", "Height", "number", "variant", 4, undefined, "cm"), attr("compartments", "Compartments", "number", "variant", 5), attr("window", "Window", "boolean", "product", 6),
  ] },
  { id: "cat-tissue", name: "Tissue Paper", slug: "tissue-paper", description: "Tissues and napkins for home, food service and events.", displayOrder: 5, isActive: true, attributes: [
    attr("ply", "Ply", "select", "product", 1, ["1 ply", "2 ply", "3 ply"]), attr("gsm", "GSM", "range", "product", 2, undefined, "gsm"), attr("sheetCount", "Sheet count", "range", "variant", 3, undefined, "sheets"), attr("dimensions", "Sheet dimensions", "text", "product", 4), attr("tissueType", "Type", "select", "product", 5, ["Napkin", "Facial tissue", "Kitchen roll", "Toilet tissue"]),
  ] },
  { id: "cat-foil", name: "Aluminium Foil Products", slug: "aluminium-foil", description: "Foil rolls and containers for food service.", displayOrder: 6, isActive: true, attributes: [
    attr("thicknessMicron", "Thickness", "range", "product", 1, undefined, "micron"), attr("widthCm", "Width", "range", "variant", 2, undefined, "cm"), attr("lengthM", "Length", "range", "variant", 3, undefined, "m"), attr("rollWeightG", "Roll weight", "number", "variant", 4, undefined, "g"), attr("productType", "Product type", "select", "product", 5, ["Foil roll", "Foil container", "Foil sheet"]),
  ] },
];

export const getCategoryBySlug = (slug: string) => categories.find((category) => category.slug === slug && category.isActive);
export const getCategoryById = (id: string) => categories.find((category) => category.id === id);
