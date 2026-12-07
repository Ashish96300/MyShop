/**
 * Seeds the database from the local sample catalogue (src/lib/catalog).
 * Idempotent: every row is upserted by primary key, so it is safe to re-run.
 * Rows are never deleted, so records you add or edit later are not removed
 * (but re-running overwrites sample rows that have the same id).
 *
 * neon-http has no transactions, so rows are written in dependency order
 * (categories -> attribute definitions -> products -> variants -> images).
 */
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { categories as sampleCategories } from "../lib/catalog/categories.ts";
import { products as sampleProducts } from "../lib/catalog/products.ts";
import { attributeDefinitions, categories, productImages, productVariants, products } from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export interface SeedSummary {
  categories: number;
  attributeDefinitions: number;
  products: number;
  variants: number;
  images: number;
}

const excluded = (column: { name: string }) => sql.raw(`excluded."${column.name}"`);

export async function seedCatalogue(db: Db): Promise<SeedSummary> {
  // Parents first so a parent_id never points at a row that does not exist yet.
  const orderedCategories = [...sampleCategories].sort((a, b) => Number(Boolean(a.parentId)) - Number(Boolean(b.parentId)));
  const summary: SeedSummary = { categories: 0, attributeDefinitions: 0, products: 0, variants: 0, images: 0 };

  for (const category of orderedCategories) {
    const row = {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image ?? null,
      parentId: category.parentId ?? null,
      displayOrder: category.displayOrder,
      isActive: category.isActive,
    };
    await db.insert(categories).values(row).onConflictDoUpdate({ target: categories.id, set: { ...row, id: undefined } });
    summary.categories += 1;
  }

  const definitionRows = sampleCategories.flatMap((category) =>
    category.attributes.map((definition) => ({
      categoryId: category.id,
      key: definition.key,
      label: definition.label,
      type: definition.type,
      unit: definition.unit ?? null,
      options: definition.options ?? null,
      filterable: definition.filterable,
      required: definition.required,
      appliesTo: definition.appliesTo,
      displayOrder: definition.displayOrder,
    })),
  );
  if (definitionRows.length) {
    await db.insert(attributeDefinitions).values(definitionRows).onConflictDoUpdate({
      target: [attributeDefinitions.categoryId, attributeDefinitions.key],
      set: {
        label: excluded(attributeDefinitions.label),
        type: excluded(attributeDefinitions.type),
        unit: excluded(attributeDefinitions.unit),
        options: excluded(attributeDefinitions.options),
        filterable: excluded(attributeDefinitions.filterable),
        required: excluded(attributeDefinitions.required),
        appliesTo: excluded(attributeDefinitions.appliesTo),
        displayOrder: excluded(attributeDefinitions.displayOrder),
      },
    });
    summary.attributeDefinitions = definitionRows.length;
  }

  for (const [productIndex, product] of sampleProducts.entries()) {
    const row = {
      id: product.id,
      categoryId: product.categoryId,
      name: product.name,
      slug: product.slug,
      description: product.description,
      brand: product.brand ?? null,
      attributes: product.attributes,
      availability: product.availability,
      status: product.status,
      isDemo: product.isDemo ?? false,
      displayOrder: productIndex + 1,
      createdAt: new Date(product.createdAt),
      updatedAt: new Date(product.updatedAt),
    };
    await db.insert(products).values(row).onConflictDoUpdate({ target: products.id, set: { ...row, id: undefined, createdAt: undefined } });
    summary.products += 1;

    for (const [variantIndex, variant] of product.variants.entries()) {
      const variantRow = {
        id: variant.id,
        productId: product.id,
        sku: variant.sku ?? null,
        name: variant.name,
        attributes: variant.attributes,
        packQuantity: variant.packQuantity ?? null,
        packUnit: variant.packUnit ?? null,
        retailPrice: variant.retailPrice === undefined ? null : variant.retailPrice.toFixed(2),
        currency: variant.currency ?? "INR",
        isActive: variant.isActive,
        displayOrder: variantIndex + 1,
      };
      await db.insert(productVariants).values(variantRow).onConflictDoUpdate({ target: productVariants.id, set: { ...variantRow, id: undefined } });
      summary.variants += 1;
    }

    for (const image of product.images) {
      const imageRow = {
        id: image.id,
        productId: product.id,
        variantId: image.variantId ?? null,
        imageUrl: image.imageUrl,
        altText: image.altText,
        displayOrder: image.displayOrder,
      };
      await db.insert(productImages).values(imageRow).onConflictDoUpdate({ target: productImages.id, set: { ...imageRow, id: undefined } });
      summary.images += 1;
    }
  }

  return summary;
}
