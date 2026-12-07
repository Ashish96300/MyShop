import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/catalog/product-detail";
import { getCategoryById, getProductBySlug } from "@/lib/catalog/repository";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const product = await getProductBySlug(slug);
  return product ? { title: product.name, description: product.description } : {};
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const product = await getProductBySlug(slug);
  if (!product) notFound();
  const category = await getCategoryById(product.categoryId);
  return <main className="page-main"><ProductDetail product={product} category={category}/></main>;
}
