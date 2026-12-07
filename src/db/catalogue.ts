/**
 * Reads the whole catalogue from PostgreSQL and maps rows to the domain types in
 * src/lib/catalog/types.ts. Takes the database as a parameter so it works with
 * Neon in production and an in-memory Postgres in tests.
 *
 * Fits the current catalogue size (a handful of queries, grouped in memory).
 * Move to per-page queries if the catalogue grows to thousands of products.
 */
import { asc } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type { AttributeDefinition, Category, Product, ProductImage, ProductVariant } from "../lib/catalog/types.ts";
import {
  attributeDefinitions,
  categories,
  productImages,
  productVariants,
  products,
  type AttributeDefinitionRow,
  type CategoryRow,
  type ProductImageRow,
  type ProductRow,
  type ProductVariantRow,
} from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export interface Catalogue {
  categories: Category[];
  products: Product[];
}

const optional = <T>(value: T | null): T | undefined => (value === null ? undefined : value);

export function mapAttributeDefinition(row: AttributeDefinitionRow): AttributeDefinition {
  return {
    key: row.key,
    label: row.label,
    type: row.type,
    unit: optional(row.unit),
    options: optional(row.options),
    filterable: row.filterable,
    required: row.required,
    appliesTo: row.appliesTo,
    displayOrder: row.displayOrder,
  };
}

export function mapCategory(row: CategoryRow, definitions: AttributeDefinitionRow[]): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image: optional(row.image),
    parentId: optional(row.parentId),
    attributes: definitions.map(mapAttributeDefinition),
    displayOrder: row.displayOrder,
    isActive: row.isActive,
  };
}

export function mapVariant(row: ProductVariantRow): ProductVariant {
  return {
    id: row.id,
    productId: row.productId,
    sku: optional(row.sku),
    name: row.name,
    attributes: row.attributes,
    packQuantity: optional(row.packQuantity),
    packUnit: optional(row.packUnit),
    // NUMERIC comes back as a string from the driver.
    retailPrice: row.retailPrice === null ? undefined : Number(row.retailPrice),
    currency: row.currency,
    isActive: row.isActive,
  };
}

export function mapImage(row: ProductImageRow): ProductImage {
  return {
    id: row.id,
    productId: row.productId,
    variantId: optional(row.variantId),
    imageUrl: row.imageUrl,
    altText: row.altText,
    displayOrder: row.displayOrder,
  };
}

export function mapProduct(row: ProductRow, variants: ProductVariantRow[], images: ProductImageRow[]): Product {
  return {
    id: row.id,
    categoryId: row.categoryId,
    name: row.name,
    slug: row.slug,
    description: row.description,
    brand: optional(row.brand),
    attributes: row.attributes,
    images: images.map(mapImage),
    variants: variants.map(mapVariant),
    availability: row.availability,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    isDemo: row.isDemo,
  };
}

function groupBy<T>(rows: T[], key: (row: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const id = key(row);
    const group = groups.get(id);
    if (group) group.push(row);
    else groups.set(id, [row]);
  }
  return groups;
}

/** Loads every category and product (all publication statuses); callers filter by status/active. */
export async function loadCatalogue(db: Db): Promise<Catalogue> {
  const [categoryRows, definitionRows, productRows, variantRows, imageRows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.displayOrder), asc(categories.name)),
    db.select().from(attributeDefinitions).orderBy(asc(attributeDefinitions.displayOrder), asc(attributeDefinitions.key)),
    db.select().from(products).orderBy(asc(products.displayOrder), asc(products.name)),
    db.select().from(productVariants).orderBy(asc(productVariants.displayOrder), asc(productVariants.name)),
    db.select().from(productImages).orderBy(asc(productImages.displayOrder), asc(productImages.id)),
  ]);

  const definitionsByCategory = groupBy(definitionRows, (row) => row.categoryId);
  const variantsByProduct = groupBy(variantRows, (row) => row.productId);
  const imagesByProduct = groupBy(imageRows, (row) => row.productId);

  return {
    categories: categoryRows.map((row) => mapCategory(row, definitionsByCategory.get(row.id) ?? [])),
    products: productRows.map((row) => mapProduct(row, variantsByProduct.get(row.id) ?? [], imagesByProduct.get(row.id) ?? [])),
  };
}
