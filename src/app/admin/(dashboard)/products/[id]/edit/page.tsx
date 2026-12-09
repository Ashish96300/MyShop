
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  Package,
  Layers3,
  Save,
  Eye,
  ChevronDown,
} from "lucide-react";
import { asc, eq, or } from "drizzle-orm";
import { notFound } from "next/navigation";

import { getDb } from "@/db";
import { products, productImages, categories, productVariants } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";

import { updateProduct } from "../../new/actions";
import CategoryField from "../../new/CategoryField";
import ProductImageUpload from "../../new/ProductImageUpload";
import ProductIdentityFields from "../../new/ProductIdentityFields";
import VariantsEditor from "../../new/VariantsEditor";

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

  // Include the current category even if it has been deactivated.
  const allCategories = await db
    .select({
      id: categories.id,
      name: categories.name,
    })
    .from(categories)
    .where(
      or(
        eq(categories.isActive, true),
        eq(categories.id, product.categoryId)
      )
    )
    .orderBy(asc(categories.displayOrder));

  const images = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(asc(productImages.displayOrder));

  const variantRows = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, id))
    .orderBy(asc(productVariants.displayOrder));

  const productImagesOnly = images
    .filter((image) => image.variantId === null)
    .map((image) => image.imageUrl);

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

      <form action={updateProduct} className="new-product-layout">
        <input type="hidden" name="id" value={product.id} />

        <div className="new-product-main">
          <section className="new-product-card">
            <div className="new-product-card-heading">
              <div className="new-product-heading-icon">
                <Package size={19} />
              </div>
              <div>
                <h2>Basic information</h2>
                <p>Name, description and category of your product.</p>
              </div>
            </div>

            <div className="new-product-fields">
              <ProductIdentityFields
                initialName={product.name}
                initialSlug={product.slug}
              />

              <div className="new-product-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  defaultValue={product.description ?? ""}
                  placeholder="Tell customers about this product..."
                />
              </div>

              <div className="new-product-two-fields">
                <div className="new-product-field">
                  <label htmlFor="brand">Brand</label>
                  <input
                    id="brand"
                    name="brand"
                    defaultValue={product.brand ?? ""}
                    placeholder="Brand name"
                  />
                </div>

                <div className="new-product-field">
                  <CategoryField
                    categories={allCategories}
                    defaultCategoryId={product.categoryId}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="new-product-card">
            <div className="new-product-card-heading">
              <div className="new-product-heading-icon">
                <ImagePlus size={19} />
              </div>
              <div>
                <h2>Product images</h2>
                <p>Show customers what your product looks like.</p>
              </div>
            </div>

            <ProductImageUpload initialImages={productImagesOnly} />
          </section>

          <section className="new-product-card">
            <div className="new-product-card-heading">
              <div className="new-product-heading-icon">
                <Layers3 size={19} />
              </div>
              <div>
                <h2>Variants</h2>
                <p>Manage different sizes, packs and product options.</p>
              </div>
            </div>

            <VariantsEditor
              initialVariants={variantRows.map((v) => ({
                id: v.id,
                // Strip the generated " · Pack of N" suffix so only the size/option is editable.
                size: v.name.replace(/\s*·?\s*Pack of \d+\s*$/i, "").trim(),
                packQuantity: v.packQuantity?.toString() ?? "",
                packUnit: v.packUnit && !/^\d+$/.test(v.packUnit) ? v.packUnit : "pcs",
                retailPrice: v.retailPrice ?? "",
              }))}
            />
          </section>
        </div>

        <aside className="new-product-sidebar">
          <section className="new-product-card new-product-publish">
            <div className="new-product-card-heading">
              <div>
                <h2>Publishing</h2>
                <p>Control your product visibility.</p>
              </div>
              <Eye size={19} />
            </div>

            <div className="new-product-field">
              <label htmlFor="status">Product status</label>
              <select
                id="status"
                name="status"
                defaultValue={product.status}
              >
                <option value="draft">Save as draft</option>
                <option value="published">Publish immediately</option>
              </select>
            </div>

            <div className="new-product-publish-note">
              <span className="new-product-status-dot" />
              Draft products aren't visible in your public catalogue.
            </div>
          </section>

          <section className="new-product-card">
            <div className="new-product-card-heading">
              <div>
                <h2>Availability</h2>
                <p>Current product availability.</p>
              </div>
              <ChevronDown size={18} />
            </div>

            <div className="new-product-field">
              <label htmlFor="availability">Availability status</label>
              <select
                id="availability"
                name="availability"
                defaultValue={product.availability}
              >
                <option value="available">Available</option>
                <option value="out_of_stock">Out of stock</option>
                <option value="on_request">On request</option>
              </select>
            </div>
          </section>

          <div className="new-product-actions">
            <button
              type="submit"
              className="new-product-publish-button"
            >
              <Eye size={17} />
              Save changes
            </button>

            <button
              type="submit"
              name="forceDraft"
              value="true"
              className="new-product-draft-button"
            >
              <Save size={17} />
              Save as draft
            </button>

            <Link href="/admin/products" className="new-product-cancel">
              Cancel
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
