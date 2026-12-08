
"use client";

import { useRef, useState } from "react";
import { ImagePlus, X, LoaderCircle } from "lucide-react";

type UploadedImage = {
  url: string;
  publicId: string;
};

export default function ProductImageUpload({
  initialImages = [],
}: {
  initialImages?: string[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<UploadedImage[]>(
    initialImages.map((url, index) => ({
      url,
      publicId: `existing-${index}`,
    }))
  );

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;

    setError("");
    setUploading(true);

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/admin/product-images", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Image upload failed.");
        }

        setImages((current) => [
          ...current,
          { url: result.url, publicId: result.publicId },
        ]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeImage(publicId: string) {
    setImages((current) =>
      current.filter((image) => image.publicId !== publicId)
    );
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        hidden
        onChange={(event) => handleFiles(event.target.files)}
      />

      <div className="new-product-upload">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full"
        >
          {uploading ? (
            <LoaderCircle className="animate-spin" size={24} />
          ) : (
            <ImagePlus size={24} />
          )}

          <h3>{uploading ? "Uploading images..." : "Add product images"}</h3>
          <p>Click to choose one or more images</p>
          <span>PNG, JPG or WEBP · Max 5 MB each</span>
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}

      {images.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image) => (
            <div
              key={image.publicId}
              className="relative overflow-hidden rounded-lg border"
            >
              <img
                src={image.url}
                alt="Product preview"
                className="h-32 w-full object-cover"
              />

              <button
                type="button"
                onClick={() => removeImage(image.publicId)}
                className="absolute right-2 top-2 rounded-full bg-white p-1 shadow"
                aria-label="Remove image"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.map((image) => (
        <input
          key={image.publicId}
          type="hidden"
          name="imageUrls"
          value={image.url}
        />
      ))}
    </div>
  );
}
