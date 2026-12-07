import type { Metadata } from "next";
import { CatalogueExplorer } from "@/components/catalog/catalogue-explorer";
import { getActiveCategories, getPublishedProducts } from "@/lib/catalog/repository";

export const revalidate = 60;

export const metadata: Metadata = { title: "Product Catalogue", description: "Browse sample disposable products and serving essentials." };

export default async function CataloguePage() {
  const [products, categories] = await Promise.all([getPublishedProducts(), getActiveCategories()]);
  return <main className="page-main"><div className="page-heading"><div><span className="eyebrow">Browse the range</span><h1>Product catalogue</h1><p>Find the right products for everyday service, food businesses and events.</p></div><span className="sample-note">Sample catalogue · Confirmed inventory not connected</span></div><CatalogueExplorer products={products} categories={categories}/></main>;
}
