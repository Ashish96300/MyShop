
"use client";

import { useMemo, useState } from "react";
import { Package, Search, Pencil } from "lucide-react";
import Link from "next/link";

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

  // Get unique categories from the products
  const categories = useMemo(() => {
    return Array.from(
      new Set(
        products
          .map((product) => product.categoryName)
          .filter((name): name is string => Boolean(name))
      )
    ).sort();
  }, [products]);

  // Apply search and filters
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
                  <th>Actions</th>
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
                      <span
                        className={`admin-status-badge ${product.status}`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td className="admin-table-slug">
                      {product.slug}
                    </td>
                    <td>
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="admin-back-link"
                      >
                        <Pencil size={15} />
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
