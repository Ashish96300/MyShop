
import Link from "next/link";
import { Package, Plus, Search } from "lucide-react";

import { getDb } from "@/db";
import { categories, products } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import ProductList from "./product-list";


export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const db = getDb();

  const allProducts = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      status: products.status,
      categoryName: categories.name,
      createdAt: products.createdAt,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt));

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <h1>Products</h1>
          <p>Manage your store catalogue.</p>
        </div>

        <Link href="/admin/products/new" className="admin-primary-button">
          <Plus size={17} />
          Add product
        </Link>
      </div>
        <ProductList products={allProducts} />
    </div>
  );
}
