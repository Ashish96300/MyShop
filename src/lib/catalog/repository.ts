/**
 * Server-side catalogue data access. Import this from Server Components, route
 * handlers and generateMetadata only (it reads DATABASE_URL); pass the results
 * to Client Components as props.
 *
 * - DATABASE_URL set  -> data comes from Neon PostgreSQL.
 * - DATABASE_URL unset -> the local sample data in categories.ts / products.ts is used.
 *
 * Query errors are not swallowed: if the database is configured but unreachable,
 * the request fails instead of silently showing sample data as if it were real.
 */
import { cache } from "react";
import { getDb } from "@/db";
import { loadCatalogue, type Catalogue } from "@/db/catalogue";
import { categories as sampleCategories } from "./categories";
import { products as sampleProducts } from "./products";
import type { Category, Product } from "./types";

/** One load per request, shared by generateMetadata and the page. */
const getCatalogue = cache(async (): Promise<Catalogue> => {
  if (process.env.DATABASE_URL) return loadCatalogue(getDb());
  return { categories: sampleCategories, products: sampleProducts };
});

export async function getActiveCategories(): Promise<Category[]> {
  const { categories } = await getCatalogue();
  return categories.filter((category) => category.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const { categories } = await getCatalogue();
  return categories.find((category) => category.slug === slug && category.isActive);
}

export async function getCategoryById(id: string): Promise<Category | undefined> {
  const { categories } = await getCatalogue();
  return categories.find((category) => category.id === id);
}

export async function getPublishedProducts(): Promise<Product[]> {
  const { products } = await getCatalogue();
  return products.filter((product) => product.status === "published");
}

export async function getProductsByCategory(categoryId: string): Promise<Product[]> {
  return (await getPublishedProducts()).filter((product) => product.categoryId === categoryId);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return (await getPublishedProducts()).find((product) => product.slug === slug);
}
