"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Image as ImageIcon, MessageCircle } from "lucide-react";
import type { Category, Product, ProductVariant } from "@/lib/catalog/types";
import { getProductEnquiryUrl } from "@/lib/business";
import { cloudinaryImageProps } from "@/lib/cloudinary";
import { PriceDisplay } from "./price-display";
import { SaveButton } from "@/components/saved/saved-items";

const domain = process.env.NEXT_PUBLIC_DOMAIN || "http://localhost:3000";;

const DETAIL_IMAGE_WIDTHS = [480, 720, 960];
const DETAIL_IMAGE_SIZES = "(max-width: 620px) 100vw, 520px";
import { VariantPicker } from "./catalogue-explorer";

export function ProductDetail({ product, category }: { product: Product; category?: Category }) {
  const variants = product.variants.filter((item) => item.isActive);
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? "");
  const selected = useMemo(() => variants.find((item) => item.id === selectedId) ?? variants[0], [selectedId, variants]);
  const image = product.images.find((item) => !item.variantId || item.variantId === selected?.id);
  const imageProps = image?.imageUrl ? cloudinaryImageProps(image.imageUrl, DETAIL_IMAGE_WIDTHS) : undefined;
  const specifications =(category?.attributes ?? []).flatMap((definition) => {
    const value = (definition.appliesTo === "product" ? product.attributes : selected?.attributes)?.[definition.key];
    if (value === undefined || value === null) return [];
    return [{ label: definition.label, value: Array.isArray(value) ? value.join(", ") : String(value), unit: definition.unit }];
  });
  const productUrl = `${domain}/products/${product.slug}`;

  const enquiryUrl = getProductEnquiryUrl(
    product.name,
    selected?.name,
    productUrl,
    image?.imageUrl,
  );
  return <div className="detail-page"><Link href={`/catalogue/${category?.slug ?? ""}`} className="back-link"><ArrowLeft size={16}/> Back to {category?.name ?? "catalogue"}</Link><div className="detail-grid"><div className="detail-image">{image && imageProps ? <img src={imageProps.src} srcSet={imageProps.srcSet} sizes={DETAIL_IMAGE_SIZES} alt={image.altText || product.name} decoding="async"/> :<div className="image-placeholder large"><ImageIcon size={34}/><span>Product photo to be added</span></div>}{product.isDemo && <span className="demo-tag">Illustrative sample</span>}</div><div className="detail-copy"><span className="eyebrow">{category?.name ?? "Catalogue"}{product.brand ? ` · ${product.brand}` : ""}</span><h1>{product.name}</h1><p className="detail-description">{product.description}</p><span className={`availability-pill ${product.availability}`}>{product.availability === "on_request" ? "Availability on request" : product.availability === "out_of_stock" ? "Out of stock" : "Available"}</span>{variants.length > 1 && <VariantPicker variants={variants} selectedId={selected?.id ?? ""} onSelect={(variant: ProductVariant) => setSelectedId(variant.id)}/>}<div className="detail-price"><PriceDisplay price={selected?.retailPrice} currency={selected?.currency}/>{selected?.packQuantity && <span>{selected.packQuantity} {selected.packUnit ?? "units"} per pack</span>}</div>{enquiryUrl ? <a className="button button-primary enquiry-button" href={enquiryUrl} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Ask about this product</a> : <button className="button button-primary enquiry-button" type="button" disabled title="Add the verified WhatsApp number in src/lib/business.ts"><MessageCircle size={17}/> WhatsApp contact to be configured</button>}<SaveButton productId={product.id} variantId={selected?.id} className="detail-save"/><p className="detail-note">Retail price and availability are confirmed on enquiry. Wholesale pricing is available by discussion.</p>{specifications.length > 0 && <div className="specifications"><h2>Product details</h2><dl>{specifications.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}{item.unit ? ` ${item.unit}` : ""}</dd></div>)}</dl></div>}</div></div></div>;
}
