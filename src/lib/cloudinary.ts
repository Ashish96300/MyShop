/**
 * Cloudinary image delivery helpers (no SDK, no extra dependency).
 *
 * `ProductImage.imageUrl` may be any of:
 *   1. A Cloudinary public ID, e.g. "myshop/paper-tea-cup"
 *      -> built into a delivery URL using NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME.
 *   2. A full Cloudinary URL (https://res.cloudinary.com/<cloud>/image/upload/...)
 *      -> optimisation / resize transformations are inserted.
 *   3. Any other absolute http(s) URL -> returned unchanged.
 *
 * Every Cloudinary image is delivered with f_auto (best format) and q_auto
 * (best quality/size trade-off). Sizes use c_limit, so images are never upscaled.
 */

export const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || undefined;

const CLOUDINARY_UPLOAD_URL = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;
const ABSOLUTE_URL = /^https?:\/\//i;

export interface CloudinaryImageProps {
  src: string;
  srcSet?: string;
}

function transformation(width?: number): string {
  return ["f_auto", "q_auto", ...(width ? ["c_limit", `w_${Math.round(width)}`] : [])].join(",");
}

/** Returns a delivery URL, or undefined when a public ID is given but no cloud name is configured. */
export function cloudinaryUrl(source: string, width?: number, cloudName = CLOUDINARY_CLOUD_NAME): string | undefined {
  const value = source.trim();
  if (!value) return undefined;

  const existing = CLOUDINARY_UPLOAD_URL.exec(value);
  if (existing) return `${existing[1]}${transformation(width)}/${existing[2]}`;

  if (ABSOLUTE_URL.test(value)) return value;

  if (!cloudName) return undefined;
  const publicId = value.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/");
  return `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/image/upload/${transformation(width)}/${publicId}`;
}

/** `src` plus a responsive `srcSet` (for Cloudinary images). Non-Cloudinary URLs get `src` only. */
export function cloudinaryImageProps(source: string, widths: number[], cloudName = CLOUDINARY_CLOUD_NAME): CloudinaryImageProps | undefined {
  const sizes = [...widths].sort((a, b) => a - b);
  const largest = sizes.at(-1);
  const src = cloudinaryUrl(source, largest, cloudName);
  if (!src) return undefined;
  const isCloudinary = src.startsWith("https://res.cloudinary.com/");
  if (!isCloudinary) return { src };
  const srcSet = sizes.map((width) => `${cloudinaryUrl(source, width, cloudName)} ${width}w`).join(", ");
  return { src, srcSet };
}
