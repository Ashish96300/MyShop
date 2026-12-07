import assert from "node:assert/strict";
import test from "node:test";
import { categories, getCategoryBySlug } from "../src/lib/catalog/categories.ts";
import { clearFilter, filterProducts, getFilterableAttributes, parseFiltersFromSearchParams, serializeFiltersToSearchParams } from "../src/lib/catalog/filtering.ts";
import { products } from "../src/lib/catalog/products.ts";
import type { Product } from "../src/lib/catalog/types.ts";

test("category configuration provides distinct filter sets without page-specific filter code", () => {
  const glasses = getCategoryBySlug("glasses");
  const plates = getCategoryBySlug("plates");
  assert.ok(glasses && plates);
  assert.deepEqual(getFilterableAttributes(glasses).map((item) => item.key), ["material", "capacityMl", "glassType", "lidIncluded", "colour"]);
  assert.deepEqual(getFilterableAttributes(plates).map((item) => item.key), ["material", "diameterIn", "shape", "compartments", "colour"]);
});

test("a variant-level capacity filter returns only products with a matching variant", () => {
  const glasses = getCategoryBySlug("glasses")!;
  const result = filterProducts(products, glasses, { capacityMl: { min: 140, max: 210 } });
  assert.deepEqual(result.map((item) => item.product.id), ["p-cup-paper"]);
  assert.deepEqual(result[0].matchingVariants.map((item) => item.attributes.capacityMl), [150, 200]);
});

test("product and variant constraints are combined and missing attributes do not match", () => {
  const plates = getCategoryBySlug("plates")!;
  assert.deepEqual(filterProducts(products, plates, { material: "Paper", diameterIn: { min: 9 } }).map((item) => item.product.id), ["p-paper-plate"]);
  assert.deepEqual(filterProducts(products, plates, { diameterIn: { min: 50 } }), []);
});

test("adding a configured category with a new attribute requires no filter-engine change", () => {
  const newCategory = { ...categories[0], id: "new-cat", slug: "new-category", name: "New Category", attributes: [{ key: "finish", label: "Finish", type: "select" as const, options: ["Matte"], appliesTo: "product" as const, filterable: true, required: false, displayOrder: 1 }] };
  const newProduct: Product = { ...products[0], id: "new-product", categoryId: newCategory.id, attributes: { finish: "Matte" }, variants: [{ ...products[0].variants[0], id: "new-variant", productId: "new-product" }] };
  assert.deepEqual(filterProducts([newProduct], newCategory, { finish: "Matte" }).map((item) => item.product.id), ["new-product"]);
});

test("clearing filters returns all published products in the category", () => {
  const tissue = getCategoryBySlug("tissue-paper")!;
  const narrowed = filterProducts(products, tissue, { ply: "2 ply" });
  assert.equal(narrowed.length, 1);
  const cleared = clearFilter({ ply: "2 ply" }, "ply");
  assert.deepEqual(filterProducts(products, tissue, cleared).map((item) => item.product.id), ["p-napkin", "p-facial-tissue"]);
});

test("optional absent values are safe and a product with no meaningful variants can still be listed", () => {
  const category = getCategoryBySlug("glasses")!;
  const withoutVariants: Product = { ...products[0], id: "no-variant", categoryId: category.id, variants: [], attributes: { ...products[0].attributes, material: "Paper" } };
  assert.equal(filterProducts([withoutVariants], category).length, 1);
  assert.deepEqual(filterProducts([withoutVariants], category, { capacityMl: { min: 100 } }), []);
  assert.deepEqual(filterProducts(products, category, { colour: "Clear" }), []);
});

test("filter parameters round-trip through URL search parameters", () => {
  const filters = { capacityMl: { min: 100, max: 200 }, material: "Paper", lidIncluded: false };
  const params = serializeFiltersToSearchParams(filters);
  assert.deepEqual(parseFiltersFromSearchParams(params, getCategoryBySlug("glasses")!), filters);
});
