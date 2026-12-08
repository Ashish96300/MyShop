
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
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { categories } from "@/db/schema";
import { createProduct } from "./actions";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const db = getDb();

  const allCategories = await db
    .select({
      id: categories.id,
      name: categories.name,
    })
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(asc(categories.displayOrder));

  return (
    <div className="admin-dashboard">
      <div className="new-product-heading">
        <div>
          <Link href="/admin/products" className="admin-back-link">
            <ArrowLeft size={16} />
            Back to products
          </Link>
          <h1>Add a new product</h1>
          <p>Add product information to your store catalogue.</p>
        </div>
      </div>

      <form action={createProduct} className="new-product-layout">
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
              <div className="new-product-field">
                <label htmlFor="name">Product name <span>*</span></label>
                <input
                  id="name"
                  name="name"
                  placeholder="e.g. Premium Paper Dona"
                  required
                />
              </div>

              <div className="new-product-field">
                <label htmlFor="slug">URL slug <span>*</span></label>
                <input
                  id="slug"
                  name="slug"
                  placeholder="premium-paper-dona"
                  required
                />
                <small>Used in your product page URL.</small>
              </div>

              <div className="new-product-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  placeholder="Tell customers about this product..."
                />
              </div>

              <div className="new-product-two-fields">
                <div className="new-product-field">
                  <label htmlFor="brand">Brand</label>
                  <input id="brand" name="brand" placeholder="Brand name" />
                </div>

                <div className="new-product-field">
                  <label htmlFor="category">Category <span>*</span></label>
                    <select
                      id="category"
                      name="categoryId"
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>
                        Select category
                      </option>

                      {allCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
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

            <div className="new-product-upload">
              <div className="new-product-upload-icon">
                <ImagePlus size={24} />
              </div>
              <h3>Add product images</h3>
              <p>Cloudinary image upload will be connected next.</p>
              <span>PNG, JPG or WEBP</span>
            </div>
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

            <div className="new-product-variants-empty">
              <Layers3 size={23} />
              <div>
                <h3>No variants added yet</h3>
                <p>Variant management will be available in the next step.</p>
              </div>
            </div>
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
              <select id="status" name="status" defaultValue="draft">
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
                defaultValue="available"
              >
                <option value="available">Available</option>
                <option value="out_of_stock">Out of stock</option>
                <option value="on_request">On request</option>
              </select>
            </div>
          </section>

          <div className="new-product-actions">
            <button type="submit" className="new-product-publish-button">
              <Eye size={17} />
              Publish product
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
