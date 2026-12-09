import { randomUUID } from "node:crypto";
import { and, eq, inArray, notInArray } from "drizzle-orm";
import { getDb } from "@/db";
import { productVariants } from "@/db/schema";

interface ParsedVariant {
  id: string;
  name: string;
  packQuantity: number | null;
  packUnit: string | null;
  retailPrice: string | null;
  isActive: boolean;
  displayOrder: number;
}

/** Reads the parallel `variant*` fields posted by the VariantsEditor. Fully empty rows are ignored. */
export function parseVariants(formData: FormData): ParsedVariant[] {
  const ids = formData.getAll("variantId").map(String);
  const sizes = formData.getAll("variantSize").map((v) => String(v).trim());
  const quantities = formData.getAll("variantQuantity").map((v) => String(v).trim());
  const units = formData.getAll("variantUnit").map((v) => String(v).trim());
  const prices = formData.getAll("variantPrice").map((v) => String(v).trim());
  const result: ParsedVariant[] = [];

  sizes.forEach((size, index) => {
    const quantity = quantities[index] ?? "";
    const unit = units[index] ?? "";
    const price = prices[index] ?? "";
    if (!size && !quantity && !price) return;
    if (!size && !quantity) throw new Error("Each variant needs a size/option (like \"8 inch\") or a pack quantity.");

    let packQuantity: number | null = null;
    if (quantity) {
      packQuantity = Number(quantity);
      if (!Number.isInteger(packQuantity) || packQuantity <= 0) throw new Error(`Pack quantity for "${size || quantity}" must be a whole number above 0.`);
    }
    // Same format as the seeded products, e.g. "250 ml · Pack of 50".
    const name = [size, packQuantity ? `Pack of ${packQuantity}` : ""].filter(Boolean).join(" · ");
    const packUnitValue = packQuantity ? (unit && !/^\d+$/.test(unit) ? unit : "pcs") : null;
    let retailPrice: string | null = null;
    if (price) {
      const n = Number(price);
      if (!Number.isFinite(n) || n < 0) throw new Error(`Price for "${name}" must be 0 or more.`);
      retailPrice = n.toFixed(2);
    }
    result.push({ id: ids[index]?.trim() ?? "", name, packQuantity, packUnit: packUnitValue, retailPrice, isActive: true, displayOrder: result.length });
  });
  return result;
}

/** Makes the product's variants match the submitted list: update existing, add new, remove the rest. */
export async function syncVariants(db: ReturnType<typeof getDb>, productId: string, variants: ParsedVariant[]) {
  const existing = await db.select({ id: productVariants.id }).from(productVariants).where(eq(productVariants.productId, productId));
  const existingIds = new Set(existing.map((row) => row.id));
  const keptIds = variants.map((v) => v.id).filter((id) => existingIds.has(id));

  // Remove variants that were deleted in the form.
  if (keptIds.length) await db.delete(productVariants).where(and(eq(productVariants.productId, productId), notInArray(productVariants.id, keptIds)));
  else if (existingIds.size) await db.delete(productVariants).where(eq(productVariants.productId, productId));

  for (const v of variants) {
    const values = { name: v.name, packQuantity: v.packQuantity, packUnit: v.packUnit, retailPrice: v.retailPrice, isActive: v.isActive, displayOrder: v.displayOrder };
    if (existingIds.has(v.id)) await db.update(productVariants).set(values).where(and(eq(productVariants.id, v.id), eq(productVariants.productId, productId)));
    else await db.insert(productVariants).values({ id: `v-${randomUUID()}`, productId, ...values });
  }
}
