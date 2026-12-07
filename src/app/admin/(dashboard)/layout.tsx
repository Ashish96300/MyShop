import type { ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";

import {
  LayoutDashboard,
  Package,
  Tags,
  Settings,
  Store,
  LogOut,
} from "lucide-react";

// @ts-ignore -- Next.js handles CSS side-effect imports.
import "../admin.css";

const navigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: Tags },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}){
await requireAdmin()

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          <span className="admin-brand-mark">AP</span>
          <span>
            <strong>Apna Pattal</strong>
            <small>Admin workspace</small>
          </span>
        </Link>

        <div className="admin-nav-label">WORKSPACE</div>

        <nav className="admin-nav">
          {navigation.map(({ label, href, icon: Icon }, index) => (
            <Link
              key={href}
              href={href}
              className={`admin-nav-link ${index === 0 ? "active" : ""}`}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-store-card">
            <Store size={18} />
            <div>
              <strong>Apna Pattal Dona Bhandar</strong>
              <small>Store management</small>
            </div>
          </div>

          <button className="admin-logout" disabled title="Authentication coming next">
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-breadcrumb">Workspace / Admin</span>
            <strong>Dashboard</strong>
          </div>

          <div className="admin-user">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>Store owner</small>
            </div>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}