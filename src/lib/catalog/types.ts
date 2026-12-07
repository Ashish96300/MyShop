export type AttributeType = "text" | "number" | "select" | "multi-select" | "boolean" | "range";
export type AttributeScope = "product" | "variant";
export type AttributeValue = string | number | boolean | string[] | null;

export interface AttributeDefinition {
  key: string;
  label: string;
  type: AttributeType;
  unit?: string;
  options?: string[];
  filterable: boolean;
  required: boolean;
  appliesTo: AttributeScope;
  displayOrder: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  parentId?: string;
  attributes: AttributeDefinition[];
  displayOrder: number;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  productId: string;
  variantId?: string;
  imageUrl: string;
  altText: string;
  displayOrder: number;
}

export type Availability = "available" | "out_of_stock" | "on_request";
export type PublicationStatus = "draft" | "published" | "archived";

export interface ProductVariant {
  id: string;
  productId: string;
  sku?: string;
  name: string;
  attributes: Record<string, AttributeValue>;
  packQuantity?: number;
  packUnit?: string;
  retailPrice?: number;
  currency?: string;
  isActive: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  brand?: string;
  attributes: Record<string, AttributeValue>;
  images: ProductImage[];
  variants: ProductVariant[];
  availability: Availability;
  status: PublicationStatus;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export type FilterSelection = string | number | boolean | string[] | { min?: number; max?: number };
export type ActiveFilters = Record<string, FilterSelection>;

export interface ProductFilterResult {
  product: Product;
  matchingVariants: ProductVariant[];
}
