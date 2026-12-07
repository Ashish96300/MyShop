import type { ActiveFilters, AttributeDefinition, AttributeValue, Category, Product, ProductFilterResult, ProductVariant } from "./types.ts";

const hasSelection = (selection: ActiveFilters[string] | undefined): boolean => {
  if (selection === undefined || selection === "") return false;
  if (Array.isArray(selection)) return selection.length > 0;
  if (typeof selection === "object") return selection.min !== undefined || selection.max !== undefined;
  return true;
};

function matches(definition: AttributeDefinition, value: AttributeValue | undefined, selection: ActiveFilters[string]): boolean {
  if (value === undefined || value === null) return false;
  if (definition.type === "range" || definition.type === "number") {
    if (typeof value !== "number") return false;
    const range = typeof selection === "object" && !Array.isArray(selection) ? selection : { min: Number(selection), max: Number(selection) };
    return (range.min === undefined || value >= range.min) && (range.max === undefined || value <= range.max);
  }
  if (definition.type === "boolean") return typeof value === "boolean" && value === selection;
  if (definition.type === "multi-select") {
    const selected = Array.isArray(selection) ? selection : [String(selection)];
    const actual = Array.isArray(value) ? value : [String(value)];
    return selected.some((item) => actual.includes(item));
  }
  if (definition.type === "text") return String(value).toLocaleLowerCase().includes(String(selection).toLocaleLowerCase());
  if (Array.isArray(value)) return value.some((item) => item === selection);
  return String(value).toLocaleLowerCase() === String(selection).toLocaleLowerCase();
}

function variantsMatchingFilters(product: Product, category: Category, filters: ActiveFilters): ProductVariant[] | null {
  const active = category.attributes.filter((definition) => hasSelection(filters[definition.key]));
  const variants = product.variants.filter((variant) => variant.isActive);
  if (variants.length === 0) return active.every((definition) => definition.appliesTo === "product" && matches(definition, product.attributes[definition.key], filters[definition.key])) ? [] : null;
  const matching = variants.filter((variant) => active.every((definition) => {
    const scope = definition.appliesTo === "product" ? product.attributes : variant.attributes;
    return matches(definition, scope[definition.key], filters[definition.key]);
  }));
  return matching.length ? matching : null;
}

export function filterProducts(products: Product[], category: Category, filters: ActiveFilters = {}): ProductFilterResult[] {
  return products.filter((product) => product.categoryId === category.id && product.status === "published").flatMap((product) => {
    const matchingVariants = variantsMatchingFilters(product, category, filters);
    if (matchingVariants === null) return [];
    return [{ product, matchingVariants }];
  });
}

export function getFilterableAttributes(category: Category): AttributeDefinition[] {
  return category.attributes.filter((attribute) => attribute.filterable).sort((a, b) => a.displayOrder - b.displayOrder);
}

export function clearFilter(filters: ActiveFilters, key: string): ActiveFilters {
  const next = { ...filters };
  delete next[key];
  return next;
}

export function parseFiltersFromSearchParams(params: URLSearchParams, category: Category): ActiveFilters {
  const filters: ActiveFilters = {};
  for (const definition of getFilterableAttributes(category)) {
    const values = params.getAll(definition.key);
    if (definition.type === "range" || definition.type === "number") {
      const min = params.get(`${definition.key}_min`);
      const max = params.get(`${definition.key}_max`);
      if (min !== null || max !== null) filters[definition.key] = { min: min ? Number(min) : undefined, max: max ? Number(max) : undefined };
      else if (values[0] !== undefined && values[0] !== "") filters[definition.key] = Number(values[0]);
    } else if (definition.type === "boolean") {
      if (values[0] === "true" || values[0] === "false") filters[definition.key] = values[0] === "true";
    } else if (definition.type === "multi-select" && values.length) filters[definition.key] = values;
    else if (values[0] !== undefined) filters[definition.key] = values[0];
  }
  return filters;
}

export function serializeFiltersToSearchParams(filters: ActiveFilters): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!hasSelection(value)) continue;
    if (typeof value === "object" && !Array.isArray(value)) {
      if (value.min !== undefined) params.set(`${key}_min`, String(value.min));
      if (value.max !== undefined) params.set(`${key}_max`, String(value.max));
    } else if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
    else params.set(key, String(value));
  }
  return params;
}

