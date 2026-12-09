"use client";

import { useState } from "react";
import { Layers3, Plus, Trash2 } from "lucide-react";

export interface VariantRow {
  id: string;
  name: string;
  packQuantity: string;
  packUnit: string;
  retailPrice: string;
}

let counter = 0;
const blank = (): VariantRow => ({ id: "", name: "", packQuantity: "", packUnit: "", retailPrice: "" });

export default function VariantsEditor({ initialVariants = [] }: { initialVariants?: VariantRow[] }) {
  const [rows, setRows] = useState<(VariantRow & { key: number })[]>(() => initialVariants.map((v) => ({ ...v, key: counter++ })));

  const update = (key: number, field: keyof VariantRow, value: string) => setRows((cur) => cur.map((r) => (r.key === key ? { ...r, [field]: value } : r)));

  return (
    <div className="variants-editor">
      {rows.length === 0 && (
        <div className="new-product-variants-empty">
          <Layers3 size={23} />
          <div>
            <h3>No variants added yet</h3>
            <p>Add sizes or packs, for example "8 inch · Pack of 50". Customers can then pick one and save it.</p>
          </div>
        </div>
      )}

      {rows.map((row, index) => (
        <div className="variant-row" key={row.key}>
          <input type="hidden" name="variantId" value={row.id} />
          <div className="new-product-field variant-name">
            <label htmlFor={`vn-${row.key}`}>Variant name {index === 0 && <span>*</span>}</label>
            <input id={`vn-${row.key}`} name="variantName" value={row.name} onChange={(e) => update(row.key, "name", e.target.value)} placeholder="e.g. 8 inch · Pack of 50" />
          </div>
          <div className="new-product-field">
            <label htmlFor={`vq-${row.key}`}>Pack quantity</label>
            <input id={`vq-${row.key}`} name="variantQuantity" type="number" min="1" step="1" inputMode="numeric" value={row.packQuantity} onChange={(e) => update(row.key, "packQuantity", e.target.value)} placeholder="50" />
          </div>
          <div className="new-product-field">
            <label htmlFor={`vu-${row.key}`}>Unit</label>
            <input id={`vu-${row.key}`} name="variantUnit" value={row.packUnit} onChange={(e) => update(row.key, "packUnit", e.target.value)} placeholder="pcs" />
          </div>
          <div className="new-product-field">
            <label htmlFor={`vp-${row.key}`}>Price (₹)</label>
            <input id={`vp-${row.key}`} name="variantPrice" type="number" min="0" step="0.01" inputMode="decimal" value={row.retailPrice} onChange={(e) => update(row.key, "retailPrice", e.target.value)} placeholder="Optional" />
          </div>
          <button type="button" className="variant-remove" onClick={() => setRows((cur) => cur.filter((r) => r.key !== row.key))} aria-label={`Remove variant ${row.name || index + 1}`}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      <button type="button" className="variant-add" onClick={() => setRows((cur) => [...cur, { ...blank(), key: counter++ }])}>
        <Plus size={16} /> Add variant
      </button>
      <small className="variant-hint">Leave the price empty to show "Ask for price".</small>
    </div>
  );
}
