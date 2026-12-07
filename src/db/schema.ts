/**
 * PostgreSQL (Neon) schema, mirroring the domain types in src/lib/catalog/types.ts.
 *
 *   categories 1 ──< attribute_definitions
 *       │  └─ parent_id (self reference, optional)
 *       └──< products 1 ──< product_variants
 *                     └──< product_images >── product_variants (optional, same product)
 *
 * Conventions
 * - Primary keys stay `text` so the existing ids ("cat-glasses", "p-cup-paper", ...) can be seeded as they are.
 * - `attributes` columns are JSONB (flexible per-category values, validated by attribute_definitions).
 * - Category definitions are normal relational rows (they drive validation and filter controls).
 * - `retail_price` is NUMERIC(12,2); Drizzle returns it as a string, convert with Number() in the data layer.
 * - Timestamps are timestamptz; the TypeScript types use ISO strings, convert with toISOString().
 */
import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { AttributeValue } from "@/lib/catalog/types";

/* -------------------------------------------------------------------------- */
/* Enums (values match AttributeType, AttributeScope, Availability, PublicationStatus) */
/* -------------------------------------------------------------------------- */
export const attributeTypeEnum = pgEnum("attribute_type", ["text", "number", "select", "multi-select", "boolean", "range"]);
export const attributeScopeEnum = pgEnum("attribute_scope", ["product", "variant"]);
export const availabilityEnum = pgEnum("availability", ["available", "out_of_stock", "on_request"]);
export const publicationStatusEnum = pgEnum("publication_status", ["draft", "published", "archived"]);

/* -------------------------------------------------------------------------- */
/* categories                                                                  */
/* -------------------------------------------------------------------------- */
export const categories = pgTable(
  "categories",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull().default(""),
    image: text("image"),
    parentId: text("parent_id").references((): AnyPgColumn => categories.id, { onDelete: "set null" }),
    displayOrder: integer("display_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [index("categories_parent_id_idx").on(table.parentId), index("categories_active_order_idx").on(table.isActive, table.displayOrder)],
);

/* -------------------------------------------------------------------------- */
/* attribute_definitions (Category.attributes)                                 */
/* -------------------------------------------------------------------------- */
export const attributeDefinitions = pgTable(
  "attribute_definitions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    label: text("label").notNull(),
    type: attributeTypeEnum("type").notNull(),
    unit: text("unit"),
    options: jsonb("options").$type<string[]>(),
    filterable: boolean("filterable").notNull().default(true),
    required: boolean("required").notNull().default(false),
    appliesTo: attributeScopeEnum("applies_to").notNull(),
    displayOrder: integer("display_order").notNull().default(0),
  },
  (table) => [unique("attribute_definitions_category_key_unique").on(table.categoryId, table.key), index("attribute_definitions_category_order_idx").on(table.categoryId, table.displayOrder)],
);

/* -------------------------------------------------------------------------- */
/* products                                                                    */
/* -------------------------------------------------------------------------- */
export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull().default(""),
    brand: text("brand"),
    attributes: jsonb("attributes").$type<Record<string, AttributeValue>>().notNull().default({}),
    availability: availabilityEnum("availability").notNull().default("on_request"),
    status: publicationStatusEnum("status").notNull().default("draft"),
    isDemo: boolean("is_demo").notNull().default(false),
    // Listing order (e.g. the home page shows the first few); lower comes first.
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("products_category_status_idx").on(table.categoryId, table.status),
    index("products_attributes_gin_idx").using("gin", table.attributes),
  ],
);

/* -------------------------------------------------------------------------- */
/* product_variants                                                            */
/* -------------------------------------------------------------------------- */
export const productVariants = pgTable(
  "product_variants",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").unique(),
    name: text("name").notNull(),
    attributes: jsonb("attributes").$type<Record<string, AttributeValue>>().notNull().default({}),
    packQuantity: integer("pack_quantity"),
    packUnit: text("pack_unit"),
    retailPrice: numeric("retail_price", { precision: 12, scale: 2 }),
    currency: text("currency").notNull().default("INR"),
    isActive: boolean("is_active").notNull().default(true),
    // Order within a product; the first variant is the default selection.
    displayOrder: integer("display_order").notNull().default(0),
  },
  (table) => [
    // Lets product_images reference (variant, product) so an image can never point at another product's variant.
    unique("product_variants_id_product_unique").on(table.id, table.productId),
    index("product_variants_product_idx").on(table.productId),
    index("product_variants_attributes_gin_idx").using("gin", table.attributes),
    check("product_variants_pack_quantity_positive", sql`${table.packQuantity} IS NULL OR ${table.packQuantity} > 0`),
    check("product_variants_price_non_negative", sql`${table.retailPrice} IS NULL OR ${table.retailPrice} >= 0`),
  ],
);

/* -------------------------------------------------------------------------- */
/* product_images (imageUrl holds a Cloudinary public ID or URL)               */
/* -------------------------------------------------------------------------- */
export const productImages = pgTable(
  "product_images",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: text("variant_id"),
    imageUrl: text("image_url").notNull(),
    altText: text("alt_text").notNull().default(""),
    displayOrder: integer("display_order").notNull().default(0),
  },
  (table) => [
    // variant_id is optional (NULL = product-wide image); when set it must belong to the same product.
    foreignKey({
      name: "product_images_variant_product_fk",
      columns: [table.variantId, table.productId],
      foreignColumns: [productVariants.id, productVariants.productId],
    }).onDelete("cascade"),
    index("product_images_product_order_idx").on(table.productId, table.displayOrder),
  ],
);

/* -------------------------------------------------------------------------- */
/* Inferred row types                                                          */
/* -------------------------------------------------------------------------- */
export type CategoryRow = typeof categories.$inferSelect;
export type NewCategoryRow = typeof categories.$inferInsert;
export type AttributeDefinitionRow = typeof attributeDefinitions.$inferSelect;
export type NewAttributeDefinitionRow = typeof attributeDefinitions.$inferInsert;
export type ProductRow = typeof products.$inferSelect;
export type NewProductRow = typeof products.$inferInsert;
export type ProductVariantRow = typeof productVariants.$inferSelect;
export type NewProductVariantRow = typeof productVariants.$inferInsert;
export type ProductImageRow = typeof productImages.$inferSelect;
export type NewProductImageRow = typeof productImages.$inferInsert;
