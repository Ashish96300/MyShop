import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { loadCatalogue } from "../src/db/catalogue.ts";
import { seedCatalogue } from "../src/db/seed.ts";
import { categories as sampleCategories } from "../src/lib/catalog/categories.ts";
import { products as sampleProducts } from "../src/lib/catalog/products.ts";

type SeedDb = Parameters<typeof seedCatalogue>[0];

async function createSeededDatabase() {
  const client = new PGlite();
  const dir = path.join(import.meta.dirname, "../src/db/migrations");
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".sql")).sort()) {
    for (const statement of fs.readFileSync(path.join(dir, file), "utf8").split("--> statement-breakpoint")) await client.exec(statement);
  }
  const db = drizzle(client) as unknown as SeedDb;
  await seedCatalogue(db);
  return { client, db };
}

// JSON round-trip drops `undefined` so optional fields compare equal to absent ones.
const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value));

test("the catalogue loaded from PostgreSQL equals the sample data it was seeded from, in the same order", async () => {
  const { client, db } = await createSeededDatabase();
  const loaded = await loadCatalogue(db);
  assert.deepEqual(plain(loaded.categories), plain(sampleCategories));
  assert.deepEqual(plain(loaded.products), plain(sampleProducts));
  await client.close();
});

test("seeding twice does not duplicate rows", async () => {
  const { client, db } = await createSeededDatabase();
  await seedCatalogue(db);
  const loaded = await loadCatalogue(db);
  assert.equal(loaded.categories.length, sampleCategories.length);
  assert.equal(loaded.products.length, sampleProducts.length);
  assert.equal(loaded.products.flatMap((product) => product.variants).length, sampleProducts.flatMap((product) => product.variants).length);
  await client.close();
});

test("prices are converted from NUMERIC strings to numbers and images attach to their product and variant", async () => {
  const { client, db } = await createSeededDatabase();
  const product = sampleProducts[0];
  const variant = product.variants[0];
  await client.query("update product_variants set retail_price = $1 where id = $2", ["12.50", variant.id]);
  await client.query("insert into product_images(id, product_id, variant_id, image_url, alt_text, display_order) values ($1,$2,$3,$4,$5,$6)", ["img-1", product.id, variant.id, "myshop/cup", "Cup", 1]);
  const loaded = await loadCatalogue(db);
  const loadedProduct = loaded.products.find((item) => item.id === product.id)!;
  assert.equal(loadedProduct.variants.find((item) => item.id === variant.id)!.retailPrice, 12.5);
  assert.deepEqual(plain(loadedProduct.images), [{ id: "img-1", productId: product.id, variantId: variant.id, imageUrl: "myshop/cup", altText: "Cup", displayOrder: 1 }]);
  await client.close();
});
