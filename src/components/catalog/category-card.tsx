import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import type { Category } from "@/lib/catalog/types";

export function CategoryCard({ category, productCount }: { category: Category; productCount: number }) {
  return <Link className="category-card" href={`/catalogue/${category.slug}`}><span className="category-card-icon"><Layers3 size={19}/></span><span className="category-card-copy"><strong>{category.name}</strong><small>{productCount} sample {productCount === 1 ? "item" : "items"}</small></span><ArrowUpRight className="category-card-arrow" size={17}/></Link>;
}
