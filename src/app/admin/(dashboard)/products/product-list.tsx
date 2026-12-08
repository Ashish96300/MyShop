
"use client";

import { useMemo, useState } from "react";
import { Package, Search, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteProduct } from "./new/actions";

type Product = {
  id: string;
  name: string;
  slug: string;
  status: "published" | "draft" | "archived";
  categoryName: string | null;
};

type ProductListProps = {
  products: Product[];
};

export default function ProductList({ products }: ProductListProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        products
          .map((product) => product.categoryName)
          .filter((name): name is string => Boolean(name))
      )
    ).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.slug.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" ||
        product.categoryName === selectedCategory;

      const matchesStatus =
        selectedStatus === "all" ||
        product.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, selectedCategory, selectedStatus]);

  return (
    <>
      <div className="admin-products-toolbar">
        <div className="admin-products-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
          className="admin-filter-select"
        >
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(event) => setSelectedStatus(event.target.value)}
          className="admin-filter-select"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>

        <span className="admin-products-count">
          {filteredProducts.length} of {products.length} products
        </span>
      </div>

      <section className="admin-section">
        {filteredProducts.length === 0 ? (
          <div className="admin-empty-state">
            <Package size={32} />
            <h3>No products found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="admin-product-table-wrapper">
            <table className="admin-product-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Slug</th>
                  <th style={{ minWidth: "190px", width: "190px" }}>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="admin-table-product-name">
                      <Package size={18} />
                      {product.name}
                    </td>

                    <td>{product.categoryName ?? "Uncategorised"}</td>

                    <td>
                      <span className={`admin-status-badge ${product.status}`}>
                        {product.status}
                      </span>
                    </td>

                    <td className="admin-table-slug">{product.slug}</td>

                    <td style={{ minWidth: "190px", width: "190px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        flexWrap: "nowrap",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="admin-back-link"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          flexShrink: 0,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Pencil size={15} />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => setProductToDelete(product)}
                        className="admin-back-link text-red-600"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          flexShrink: 0,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
          >
            <div className="mb-4 flex items-center gap-3 text-red-600">
              <Trash2 size={24} />
              <h2 id="delete-product-title" className="text-lg font-semibold">
                Delete product?
              </h2>
            </div>

            <p className="mb-6 text-sm text-gray-600">
              Are you sure you want to permanently delete{" "}
              <strong>{productToDelete.name}</strong>? This will also delete
              its variants and image records. This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <form action={deleteProduct}>
                <input
                  type="hidden"
                  name="id"
                  value={productToDelete.id}
                />
                <button
                  type="submit"
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white"
                >
                  Delete permanently
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
