import type { Metadata } from "next";
import { CatalogueExplorer } from "@/components/catalog/catalogue-explorer";
import { products } from "@/lib/catalog/products";

export const metadata: Metadata = { title: "Product Catalogue", description: "Browse sample disposable products and serving essentials." };

export default function CataloguePage() {
  return <main className="page-main"><div className="page-heading"><div><span className="eyebrow">Browse the range</span><h1>Product catalogue</h1><p>Find the right products for everyday service, food businesses and events.</p></div><span className="sample-note">Sample catalogue · Confirmed inventory not connected</span></div><CatalogueExplorer products={products}/></main>;
}
