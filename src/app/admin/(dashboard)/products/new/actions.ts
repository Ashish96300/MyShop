
"use server";

import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, products,productImages  } from "@/db/schema";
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
  ).trim();

  const categoryName = String(
    formData.get("categoryName") ?? ""
  ).trim();

  const status =
    formData.get("forceDraft") === "true"
      ? "draft"
      : String(formData.get("status") ?? "draft");

  const availability = String(
    formData.get("availability") ?? "on_request"
  );
  const imageUrls = formData
  .getAll("imageUrls")
  .map((value) => String(value).trim())
  .filter(Boolean);

  if (!name || !slug) {
    throw new Error("Product name and slug are required.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Please enter a valid URL slug.");
  }

  if (!categoryId && !categoryName) {
    throw new Error("Please select or create a category.");
  }

  if (categoryId && categoryName) {
    throw new Error("Please select only one category option.");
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

  // Check whether the product slug already exists.
  const [existingProduct] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);

  if (existingProduct) {
    throw new Error("A product with this URL slug already exists.");
  }

  let resolvedCategoryId = categoryId;

  // Create or reuse a category when a new name is provided.
  if (categoryName) {
    const categorySlug = categoryName
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!categorySlug) {
      throw new Error("Please enter a valid category name.");
    }

    await db
      .insert(categories)
      .values({
        id: `cat-${randomUUID()}`,
        name: categoryName,
        slug: categorySlug,
      })
      .onConflictDoNothing({
        target: categories.slug,
      });

    const [category] = await db
      .select({
        id: categories.id,
        isActive: categories.isActive,
      })
      .from(categories)
      .where(eq(categories.slug, categorySlug))
      .limit(1);

    if (!category || !category.isActive) {
      throw new Error(
        "This category already exists but is inactive. Please choose another name."
      );
    }

    resolvedCategoryId = category.id;
  } else {
    // Validate the selected existing category.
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
  }

  const productId = `p-${randomUUID()}`;

  await db.insert(products).values({
    id: productId,
    name,
    slug,
    description,
    brand: brand || null,
    categoryId: resolvedCategoryId,
    status: status as "draft" | "published",
    availability: availability as
      | "available"
      | "out_of_stock"
      | "on_request",
  });
  if (imageUrls.length > 0) {
  await db.insert(productImages).values(
    imageUrls.map((imageUrl, index) => ({
      id: `img-${randomUUID()}`,
      productId,
      imageUrl,
      displayOrder: index,
    }))
  );
}

  redirect("/admin/products");
}
