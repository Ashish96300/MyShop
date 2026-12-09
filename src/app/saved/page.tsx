import type { Metadata } from "next";
import { SavedList } from "@/components/saved/saved-list";
import { getPublishedProducts } from "@/lib/catalog/repository";

export const revalidate = 60;
export const metadata: Metadata = { title: "Saved items", description: "Products you saved to find again later." };

export default async function SavedPage() {
  const products = await getPublishedProducts();
  return <main className="page-main"><div className="page-heading"><div><span className="eyebrow">Your list</span><h1>Saved items</h1><p>Products you saved on this device, so you can find them again quickly.</p></div></div><SavedList products={products}/></main>;
}
