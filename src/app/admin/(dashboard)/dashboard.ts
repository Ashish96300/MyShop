
import "server-only";

import { count, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, products } from "@/db/schema";

export async function getDashboardData() {
  const db = getDb();

  // Count products grouped by publication status.
  const statusCounts = await db
    .select({
      status: products.status,
      total: count(),
    })
    .from(products)
    .groupBy(products.status);

  const counts = {
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
  };

  for (const item of statusCounts) {
    counts[item.status] = Number(item.total);
    counts.total += Number(item.total);
  }

  // Fetch the five most recently created products.
  const recentProducts = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      status: products.status,
      createdAt: products.createdAt,
      categoryName: categories.name,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt))
    .limit(5);

  return {
    counts,
    recentProducts,
  };
}
