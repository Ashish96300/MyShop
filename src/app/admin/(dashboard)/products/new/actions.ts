
"use server";

import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, products } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { randomUUID } from "node:crypto";

export async function createProduct(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase();
  const description = String(
    formData.get("description") ?? ""
  ).trim();
  const brand = String(formData.get("brand") ?? "").trim();
  const categoryId = String(
    formData.get("categoryId") ?? ""
  );
  const status =
  formData.get("forceDraft") === "true"
    ? "draft"
    : String(formData.get("status") ?? "draft");
  const availability = String(
    formData.get("availability") ?? "on_request"
  );

  if (!name || !slug || !categoryId) {
    throw new Error("Name, slug and category are required.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Please enter a valid URL slug.");
  }

  if (!["draft", "published"].includes(status)) {
    throw new Error("Invalid product status.");
  }

  if (
    !["available", "out_of_stock", "on_request"].includes(
      availability
    )
  ) {
    throw new Error("Invalid availability status.");
  }

  const db = getDb();

  const [category] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(
      and(
        eq(categories.id, categoryId),
        eq(categories.isActive, true)
      )
    )
    .limit(1);

  if (!category) {
    throw new Error("Selected category is not available.");
  }

  const [existingProduct] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);

  if (existingProduct) {
    throw new Error("A product with this URL slug already exists.");
  }

  await db.insert(products).values({
    id: `p-${randomUUID()}`,
    name,
    slug,
    description,
    brand: brand || null,
    categoryId,
    status: status as "draft" | "published",
    availability: availability as
      | "available"
      | "out_of_stock"
      | "on_request",
  });

  redirect("/admin/products");
}
