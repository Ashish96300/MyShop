import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogueExplorer } from "@/components/catalog/catalogue-explorer";
import { getActiveCategories, getCategoryBySlug, getProductsByCategory } from "@/lib/catalog/repository";

export const revalidate = 60;

export async function generateStaticParams() { return (await getActiveCategories()).map((item) => ({ category: item.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category: slug } = await params; const category = await getCategoryBySlug(slug);
  return category ? { title: category.name, description: category.description } : {};
}
export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params; const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const categoryProducts = await getProductsByCategory(category.id);
  return <main className="page-main"><div className="breadcrumb"><a href="/catalogue">Catalogue</a><span>/</span><span>{category.name}</span></div><div className="page-heading category-heading"><div><span className="eyebrow">Category</span><h1>{category.name}</h1><p>{category.description}</p></div><span className="sample-note">Sample listings only</span></div><CatalogueExplorer products={categoryProducts} category={category}/></main>;
}
