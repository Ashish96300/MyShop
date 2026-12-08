
"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { categories, products,productImages  } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { randomUUID } from "node:crypto";
import { and, eq, isNull, ne } from "drizzle-orm";
import { deleteCloudinaryImage } from "@/lib/cloudinary-admin";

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


export async function updateProduct(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const description = String(formData.get("description") ?? "").trim();
  const brand = String(formData.get("brand") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const categoryName = String(formData.get("categoryName") ?? "").trim();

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

  if (!id || !name || !slug) {
    throw new Error("Product ID, name and slug are required.");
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

  if (!["available", "out_of_stock", "on_request"].includes(availability)) {
    throw new Error("Invalid availability status.");
  }

  const db = getDb();

  const [existingProduct] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!existingProduct) {
    throw new Error("Product not found.");
  }

  const [duplicateSlug] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.slug, slug), ne(products.id, id)))
    .limit(1);

  if (duplicateSlug) {
    throw new Error("Another product already uses this URL slug.");
  }

  let resolvedCategoryId = categoryId;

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
      .onConflictDoNothing({ target: categories.slug });

    const [category] = await db
      .select({ id: categories.id, isActive: categories.isActive })
      .from(categories)
      .where(eq(categories.slug, categorySlug))
      .limit(1);

    if (!category || !category.isActive) {
      throw new Error("This category already exists but is inactive.");
    }

    resolvedCategoryId = category.id;
  } else {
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
  // Find existing product-wide images before replacing them.
const previousImages = await db
  .select({ imageUrl: productImages.imageUrl })
  .from(productImages)
  .where(
    and(
      eq(productImages.productId, id),
      isNull(productImages.variantId)
    )
  );

const nextImageSet = new Set(imageUrls);

  // Delete only images that are no longer needed.
  for (const imageUrl of new Set(previousImages.map((image) => image.imageUrl))) {
    if (nextImageSet.has(imageUrl)) {
      continue;
    }

    // Check whether another product or variant still uses this image.
    const references = await db
      .select({
        productId: productImages.productId,
        variantId: productImages.variantId,
      })
      .from(productImages)
      .where(eq(productImages.imageUrl, imageUrl));

    const isUsedElsewhere = references.some(
      (reference) =>
        reference.productId !== id || reference.variantId !== null
    );

    if (!isUsedElsewhere) {
      await deleteCloudinaryImage(imageUrl);
    }
  }
  await db
    .update(products)
    .set({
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
      updatedAt: new Date(),
    })
    .where(eq(products.id, id));

  // Replace only product-wide images; preserve variant-specific images.
  await db
    .delete(productImages)
    .where(
      and(
        eq(productImages.productId, id),
        isNull(productImages.variantId)
      )
    );

  if (imageUrls.length > 0) {
    await db.insert(productImages).values(
      imageUrls.map((imageUrl, index) => ({
        id: `img-${randomUUID()}`,
        productId: id,
        imageUrl,
        displayOrder: index,
      }))
    );
  }

  redirect("/admin/products");
}


export async function deleteProduct(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    throw new Error("Product ID is required.");
  }

  const db = getDb();

  // Get all images belonging to this product
  const images = await db
    .select({ imageUrl: productImages.imageUrl })
    .from(productImages)
    .where(eq(productImages.productId, id));

  // Delete images from Cloudinary first
  for (const image of images) {
    await deleteCloudinaryImage(image.imageUrl);
  }

  // Delete product from database
  const [deletedProduct] = await db
    .delete(products)
    .where(eq(products.id, id))
    .returning({ id: products.id });

  if (!deletedProduct) {
    throw new Error("Product not found.");
  }

  redirect("/admin/products");
}

