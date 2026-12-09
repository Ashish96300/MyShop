"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Image as ImageIcon } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { cloudinaryImageProps } from "@/lib/cloudinary";
import { PriceDisplay, formatPrice } from "./price-display";
import { SaveButton } from "@/components/saved/saved-items";

const CARD_IMAGE_WIDTHS = [320, 480, 640];
const CARD_IMAGE_SIZES = "(max-width: 620px) 50vw, (max-width: 900px) 33vw, 380px";

export function ProductCard({ product, matchingVariants }: { product: Product; matchingVariants: ProductVariant[] }) {
  const variants = matchingVariants.length ? matchingVariants : product.variants.filter((item) => item.isActive);
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? "");
  const selectedVariant = useMemo(() => variants.find((item) => item.id === selectedId) ?? variants[0], [selectedId, variants]);
  const image = product.images.filter((item) => !item.variantId || item.variantId === selectedVariant?.id).sort((a, b) => a.displayOrder - b.displayOrder)[0];
  const imageProps = image?.imageUrl ? cloudinaryImageProps(image.imageUrl, CARD_IMAGE_WIDTHS) : undefined;
  return <article className="product-card">
    <Link href={`/products/${product.slug}`} className="product-image-link" aria-label={`View ${product.name}`}>
      <div className="product-image">{image && imageProps ? <img src={imageProps.src} srcSet={imageProps.srcSet} sizes={CARD_IMAGE_SIZES} alt={image.altText || product.name} loading="lazy" decoding="async" /> :<div className="image-placeholder"><ImageIcon size={26} strokeWidth={1.4}/><span>Product photo to be added</span></div>}{product.isDemo && <span className="demo-tag">Sample</span>}<span className={`availability-pill ${product.availability}`}>{product.availability === "on_request" ? "On request" : product.availability === "out_of_stock" ? "Out of stock" : "Available"}</span></div>
    </Link>
    <div className="product-card-body"><div className="product-card-copy"><span className="eyebrow">{product.brand ?? "Catalogue sample"}</span><h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3><p>{product.description}</p></div>
      {variants.length > 1 ? <label className="variant-picker"><span>Pack & size</span><select value={selectedVariant?.id ?? ""} aria-label={`${product.name} pack and size`} onChange={(event) => setSelectedId(event.target.value)}>{variants.map((variant) => <option value={variant.id} key={variant.id}>{variant.name}</option>)}</select></label> : selectedVariant && <p className="single-variant-note">{selectedVariant.name}</p>}
      <div className="product-card-bottom"><PriceDisplay price={selectedVariant?.retailPrice} currency={selectedVariant?.currency}/><Link className="card-enquiry-link" href={`/products/${product.slug}`}>Ask about it <ArrowUpRight size={14}/></Link></div><SaveButton productId={product.id} variantId={selectedVariant?.id} className="card-save"/>
      {selectedVariant?.packQuantity && <p className="pack-note">{selectedVariant.packQuantity} {selectedVariant.packUnit ?? "units"} per pack</p>}
    </div>
  </article>;
}
