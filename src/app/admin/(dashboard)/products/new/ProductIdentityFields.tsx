
"use client";

import { useState } from "react";

function generateSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

type ProductIdentityFieldsProps = {
  initialName?: string;
  initialSlug?: string;
};

export default function ProductIdentityFields({
  initialName = "",
  initialSlug = "",
}: ProductIdentityFieldsProps) {
  const [name, setName] = useState(initialName);
  const [slug, setSlug] = useState(initialSlug);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    Boolean(initialSlug)
  );

  function handleNameChange(value: string) {
    setName(value);

    if (!slugManuallyEdited) {
      setSlug(generateSlug(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlug(value);
    setSlugManuallyEdited(true);
  }

  function resetSlug() {
    setSlug(generateSlug(name));
    setSlugManuallyEdited(false);
  }

  return (
    <>
      <div className="new-product-field">
        <label htmlFor="name">
          Product name <span>*</span>
        </label>
        <input
          id="name"
          name="name"
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="e.g. Premium Paper Dona"
          required
        />
      </div>

      <div className="new-product-field">
        <label htmlFor="slug">
          URL slug <span>*</span>
        </label>
        <input
          id="slug"
          name="slug"
          value={slug}
          onChange={(event) => handleSlugChange(event.target.value)}
          placeholder="premium-paper-dona"
          required
        />
        <small>
          Used in your product page URL.{" "}
          <button type="button" onClick={resetSlug}>
            Generate from name
          </button>
        </small>
      </div>
    </>
  );
}
