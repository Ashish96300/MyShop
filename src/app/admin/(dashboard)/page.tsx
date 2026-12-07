
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  FileEdit,
  Archive,
  Plus,
  ArrowUpRight,
} from "lucide-react";

import { getDashboardData } from "@/lib/admin/dashboard";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const { counts, recentProducts } = await getDashboardData();

  const stats = [
    {
      label: "Total Products",
      value: counts.total,
      icon: Package,
      color: "green",
    },
    {
      label: "Published",
      value: counts.published,
      icon: CheckCircle2,
      color: "blue",
    },
    {
      label: "Drafts",
      value: counts.draft,
      icon: FileEdit,
      color: "orange",
    },
    {
      label: "Archived",
      value: counts.archived,
      icon: Archive,
      color: "gray",
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <h1>Overview</h1>
          <p>Here's what's happening with your store.</p>
        </div>

        <Link href="/admin/products" className="admin-primary-button">
          <Plus size={17} />
          Add product
        </Link>
      </div>

      <div className="admin-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="admin-stat-card" key={stat.label}>
              <div className={`admin-stat-icon ${stat.color}`}>
                <Icon size={20} />
              </div>

              <p>{stat.label}</p>
              <h2>{stat.value}</h2>
            </div>
          );
        })}
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Recent products</h2>
            <p>Your latest additions to the catalogue.</p>
          </div>

          <Link href="/admin/products" className="admin-text-link">
            View all <ArrowUpRight size={15} />
          </Link>
        </div>

        {recentProducts.length === 0 ? (
          <div className="admin-empty-state">
            <Package size={30} />
            <h3>No products yet</h3>
            <p>Products you add will appear here.</p>
            <Link href="/admin/products" className="admin-primary-button">
              <Plus size={17} />
              Add your first product
            </Link>
          </div>
        ) : (
          <div className="admin-recent-products">
            {recentProducts.map((product) => (
              <div className="admin-recent-product" key={product.id}>
                <div className="admin-product-placeholder">
                  <Package size={20} />
                </div>

                <div className="admin-recent-product-info">
                  <h3>{product.name}</h3>
                  <p>{product.categoryName ?? "Uncategorised"}</p>
                </div>

                <span
                  className={`admin-status-badge ${product.status}`}
                >
                  {product.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
