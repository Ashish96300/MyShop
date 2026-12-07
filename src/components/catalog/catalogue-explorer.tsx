"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { filterProducts, getFilterableAttributes, parseFiltersFromSearchParams, serializeFiltersToSearchParams, clearFilter } from "@/lib/catalog/filtering";
import type { ActiveFilters, AttributeDefinition, Category, FilterSelection, Product, ProductVariant } from "@/lib/catalog/types";
import { ProductCard } from "./product-card";
import { formatPrice } from "./price-display";

/** `category` selects a category page (filters shown); `categories` feeds the category tabs on the all-products view. Both come from the server. */
export function CatalogueExplorer({ products, category, categories = [] }: { products: Product[]; category?: Category; categories?: Category[] }) {
  const availableCategories = categories.filter((item) => item.isActive);
  const scopedProducts = category ? products.filter((item) => item.categoryId === category.id) : products;
  const [filters, setFilters] = useState<ActiveFilters>({});
  const [filtersReady, setFiltersReady] = useState(false);
  const [query, setQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    if (!category) return;
    const params = new URLSearchParams(window.location.search);
    setFilters(parseFiltersFromSearchParams(params, category));
    setFiltersReady(true);
  }, [category]);

  useEffect(() => {
    if (!category || !filtersReady) return;
    const params = serializeFiltersToSearchParams(filters);
    const suffix = params.size ? `?${params.toString()}` : "";
    window.history.replaceState({}, "", `${window.location.pathname}${suffix}`);
  }, [filters, category, filtersReady]);

  const result = useMemo(() => {
    let list = category ? filterProducts(scopedProducts, category, filters) : scopedProducts.map((product) => ({ product, matchingVariants: product.variants.filter((item) => item.isActive) }));
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (normalizedQuery) list = list.filter(({ product }) => `${product.name} ${product.description}`.toLocaleLowerCase().includes(normalizedQuery));
    return list;
  }, [category, scopedProducts, filters, query]);

  const updateFilter = (key: string, selection: FilterSelection | undefined) => {
    setFilters((current) => {
      if (selection === undefined || selection === "" || (Array.isArray(selection) && selection.length === 0)) return clearFilter(current, key);
      return { ...current, [key]: selection };
    });
  };

  return (
    <section className="catalogue-shell">
      {!category && <div className="category-tabs" aria-label="Browse categories"><Link className="category-tab active" href="/catalogue">All products</Link>{availableCategories.map((item) => <Link className="category-tab" href={`/catalogue/${item.slug}`} key={item.id}>{item.name}</Link>)}</div>}
      <div className="catalogue-toolbar">
        <label className="search-field"><Search size={18} aria-hidden="true"/><span className="sr-only">Search products</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the catalogue" /></label>
        {category && <button className="filter-toggle" type="button" aria-expanded={isFilterOpen} onClick={() => setIsFilterOpen((open) => !open)}><SlidersHorizontal size={16}/>{isFilterOpen ? "Hide filters" : "Filters"}</button>}
        <span className="result-count">{result.length} {result.length === 1 ? "product" : "products"}</span>
      </div>
      <div className={`catalogue-layout ${category && isFilterOpen ? "filters-visible" : ""}`}>
        {category && <aside className="filter-panel" aria-label="Product filters"><div className="filter-panel-heading"><h2>Refine results</h2><button className="text-button" type="button" onClick={() => setFilters({})}>Clear all</button></div>{getFilterableAttributes(category).map((definition) => <FilterControl key={definition.key} definition={definition} value={filters[definition.key]} onChange={(value) => updateFilter(definition.key, value)} />)}</aside>}
        <div className="product-grid-area">
          {result.length ? <div className="product-grid">{result.map(({ product, matchingVariants }) => <ProductCard key={product.id} product={product} matchingVariants={matchingVariants} />)}</div> : <div className="empty-state"><div className="empty-state-mark"><Search size={22}/></div><h2>No products found</h2><p>Try changing your search or clearing some filters.</p><button className="button button-secondary" type="button" onClick={() => { setFilters({}); setQuery(""); }}>Clear search and filters</button></div>}
        </div>
      </div>
    </section>
  );
}

function FilterControl({ definition, value, onChange }: { definition: AttributeDefinition; value: FilterSelection | undefined; onChange: (value: FilterSelection | undefined) => void }) {
  const inputId = `filter-${definition.key}`;
  if (definition.type === "boolean") return <fieldset className="filter-group"><legend>{definition.label}</legend><label className="check-option"><input id={inputId} type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked ? true : undefined)}/>Yes</label></fieldset>;
  if (definition.type === "range" || definition.type === "number") {
    const range = typeof value === "object" && !Array.isArray(value) ? value : {};
    const updateRange = (bound: "min" | "max", raw: string) => {
      const next = { ...range, [bound]: raw === "" ? undefined : Number(raw) };
      if (next.min === undefined && next.max === undefined) onChange(undefined); else onChange(next);
    };
    return <fieldset className="filter-group"><legend>{definition.label}{definition.unit ? <span className="unit-label"> ({definition.unit})</span> : null}</legend><div className="range-inputs"><label><span className="sr-only">Minimum {definition.label}</span><input aria-label={`Minimum ${definition.label}`} type="number" value={range.min ?? ""} placeholder="Min" onChange={(event) => updateRange("min", event.target.value)}/></label><span aria-hidden="true">to</span><label><span className="sr-only">Maximum {definition.label}</span><input aria-label={`Maximum ${definition.label}`} type="number" value={range.max ?? ""} placeholder="Max" onChange={(event) => updateRange("max", event.target.value)}/></label></div></fieldset>;
  }
  if (definition.type === "multi-select") return <fieldset className="filter-group"><legend>{definition.label}</legend>{(definition.options ?? []).map((option) => { const selected = Array.isArray(value) ? value : []; return <label className="check-option" key={option}><input type="checkbox" checked={selected.includes(option)} onChange={(event) => onChange(event.target.checked ? [...selected, option] : selected.filter((item) => item !== option))}/>{option}</label>; })}</fieldset>;
  if (definition.type === "text") return <label className="filter-group filter-select" htmlFor={inputId}><span className="filter-label">{definition.label}</span><input id={inputId} className="text-filter-input" type="search" value={typeof value === "string" ? value : ""} onChange={(event) => onChange(event.target.value || undefined)} placeholder={`Search ${definition.label.toLowerCase()}`} /></label>;
  return <label className="filter-group filter-select" htmlFor={inputId}><span className="filter-label">{definition.label}</span><select id={inputId} value={typeof value === "string" ? value : ""} onChange={(event) => onChange(event.target.value || undefined)}><option value="">Any</option>{(definition.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}

export function VariantPicker({ variants, selectedId, onSelect }: { variants: ProductVariant[]; selectedId: string; onSelect: (variant: ProductVariant) => void }) {
  return <label className="variant-picker"><span>Pack & size</span><select value={selectedId} onChange={(event) => { const selected = variants.find((item) => item.id === event.target.value); if (selected) onSelect(selected); }}>{variants.map((item) => <option key={item.id} value={item.id}>{item.name}{item.retailPrice === undefined ? " · Ask for price" : ` · ${formatPrice(item.retailPrice, item.currency)}`}</option>)}</select></label>;
}

export function ActiveFilterPills({ category, filters, onClear }: { category: Category; filters: ActiveFilters; onClear: (key: string) => void }) {
  const entries = Object.entries(filters);
  if (!entries.length) return null;
  return <div className="active-filters">{entries.map(([key, value]) => { const label = category.attributes.find((item) => item.key === key)?.label ?? key; const pretty = typeof value === "object" ? Object.entries(value).map(([bound, amount]) => `${bound} ${amount}`).join(" · ") : Array.isArray(value) ? value.join(", ") : String(value); return <button type="button" className="filter-pill" key={key} onClick={() => onClear(key)}>{label}: {pretty}<X size={13}/></button>; })}</div>;
}
