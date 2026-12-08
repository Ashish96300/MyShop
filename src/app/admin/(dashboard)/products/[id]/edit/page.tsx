
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { eq, asc } from "drizzle-orm";
import { notFound } from "next/navigation";

import { getDb } from "@/db";
import { products, productImages, categories } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const db = getDb();

  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!product) {
    notFound();
  }

  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, product.categoryId))
    .limit(1);

  const images = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(asc(productImages.displayOrder));

  return (
    <div className="admin-dashboard">
      <div className="new-product-heading">
        <div>
          <Link href="/admin/products" className="admin-back-link">
            <ArrowLeft size={16} />
            Back to products
          </Link>

          <h1>Edit product</h1>
          <p>Update the information for {product.name}.</p>
        </div>
      </div>

      <section className="new-product-card">
        <h2>Product details loaded successfully</h2>

        <p><strong>Name:</strong> {product.name}</p>
        <p><strong>Slug:</strong> {product.slug}</p>
        <p><strong>Description:</strong> {product.description}</p>
        <p><strong>Brand:</strong> {product.brand || "Not specified"}</p>
        <p><strong>Category:</strong> {category?.name || "Unknown"}</p>
        <p><strong>Status:</strong> {product.status}</p>
        <p><strong>Availability:</strong> {product.availability}</p>
        <p><strong>Images:</strong> {images.length}</p>
      </section>
    </div>
  );
}
