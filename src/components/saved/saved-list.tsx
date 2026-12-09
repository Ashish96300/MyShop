"use client";

import Link from "next/link";
import { Heart, Image as ImageIcon, Trash2 } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { cloudinaryImageProps } from "@/lib/cloudinary";
import { PriceDisplay } from "@/components/catalog/price-display";
import { NO_VARIANT, useSavedItems } from "./saved-items";

export function SavedList({ products }: { products: Product[] }) {
  const { items, ready, remove } = useSavedItems();
  if (!ready) return <p className="saved-status">Loading your saved items…</p>;

  const rows = items.flatMap<{ product: Product; variant?: ProductVariant; savedId: string }>((item) => {
    const product = products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId && v.isActive);
    if (product && variant) return [{ product, variant, savedId: item.variantId }];
    // Product saved while it had no variants (or its variant was later removed): keep it listed.
    if (product && (item.variantId === NO_VARIANT || !product.variants.some((v) => v.isActive))) return [{ product, savedId: item.variantId }];
    return [];
  });

  if (!rows.length) return <div className="empty-state"><span className="empty-state-mark"><Heart size={22}/></span><h2>No saved items yet</h2><p>Tap “Save” on any product and it will show up here next time you visit.</p><Link className="button button-primary" href="/catalogue">Browse catalogue</Link></div>;

  return <ul className="saved-list">
    {rows.map(({ product, variant, savedId }) => {
      const image = product.images.filter((i) => !i.variantId || i.variantId === variant?.id).sort((a, b) => a.displayOrder - b.displayOrder)[0];
      const props = image?.imageUrl ? cloudinaryImageProps(image.imageUrl, [160, 240]) : undefined;
      return <li className="saved-row" key={`${product.id}-${savedId}`}>
        <Link href={`/products/${product.slug}`} className="saved-thumb" aria-label={`View ${product.name}`}>
          {image && props ? <img src={props.src} srcSet={props.srcSet} sizes="96px" alt={image.altText || product.name} loading="lazy"/> : <ImageIcon size={24} strokeWidth={1.4}/>}
        </Link>
        <div className="saved-info">
          <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
          {variant && <p>{variant.name}</p>}
          <PriceDisplay price={variant?.retailPrice} currency={variant?.currency}/>
        </div>
        <button type="button" className="saved-remove" onClick={() => remove(product.id, savedId)} aria-label={`Remove ${product.name} from saved items`}><Trash2 size={16}/> Remove</button>
      </li>;
    })}
  </ul>;
}
