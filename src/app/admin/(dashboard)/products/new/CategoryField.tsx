
"use client";

import { useState } from "react";

type Category = {
  id: string;
  name: string;
};

export default function CategoryField({
  categories,
  defaultCategoryId = "",
}: {
  categories: Category[];
  defaultCategoryId?: string;
}) {
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(defaultCategoryId);

  return (
    <div className="new-product-field">
      <label htmlFor="category">
        Category <span>*</span>
      </label>

      <select
        id="category"
        name="categoryId"
        value={selectedCategory}
        required={!isNewCategory}
        disabled={isNewCategory}
        onChange={(e) => {
          const value = e.target.value;
          setSelectedCategory(value);
          setIsNewCategory(value === "__new__");
        }}
      >
        <option value="" disabled>
          Select category
        </option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}

        <option value="__new__">+ Add new category</option>
      </select>

      {isNewCategory && (
        <div className="new-product-field">
          <label htmlFor="categoryName">
            New category name <span>*</span>
          </label>

          <input
            id="categoryName"
            name="categoryName"
            placeholder="e.g. Spoons & Cutlery"
            required
            autoFocus
          />

          <button
            type="button"
            onClick={() => {
              setIsNewCategory(false);
              setSelectedCategory(defaultCategoryId);
            }}
          >
            Choose an existing category
          </button>
        </div>
      )}
    </div>
  );
}
