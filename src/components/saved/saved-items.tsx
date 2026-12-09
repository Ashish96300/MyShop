"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Heart } from "lucide-react";

export interface SavedItem { productId: string; variantId: string }

const STORAGE_KEY = "myshop-saved-items";
export const NO_VARIANT = "no-variant";

interface SavedContextValue {
  items: SavedItem[];
  ready: boolean;
  isSaved: (productId: string, variantId: string) => boolean;
  toggle: (productId: string, variantId: string) => void;
  remove: (productId: string, variantId: string) => void;
}

const SavedContext = createContext<SavedContextValue | null>(null);

function readStorage(): SavedItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((i) => typeof i?.productId === "string" && typeof i?.variantId === "string") : [];
  } catch { return []; }
}

export function SavedItemsProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(readStorage());
    setReady(true);
    // Keep other open tabs in sync.
    const onStorage = (event: StorageEvent) => { if (event.key === STORAGE_KEY) setItems(readStorage()); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((change: (current: SavedItem[]) => SavedItem[]) => {
    const next = change(readStorage());
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage unavailable: keep in memory only */ }
    setItems(next);
  }, []);

  const value = useMemo<SavedContextValue>(() => {
    const same = (a: SavedItem, productId: string, variantId: string) => a.productId === productId && a.variantId === variantId;
    return {
      items,
      ready,
      isSaved: (productId, variantId) => items.some((i) => same(i, productId, variantId)),
      toggle: (productId, variantId) => update((cur) => cur.some((i) => same(i, productId, variantId)) ? cur.filter((i) => !same(i, productId, variantId)) : [...cur, { productId, variantId }]),
      remove: (productId, variantId) => update((cur) => cur.filter((i) => !same(i, productId, variantId))),
    };
  }, [items, ready, update]);

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSavedItems(): SavedContextValue {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSavedItems must be used inside SavedItemsProvider");
  return ctx;
}

/** Navbar link with a count badge. */
export function SavedNavLink() {
  const { items, ready } = useSavedItems();
  const count = ready ? items.length : 0;
  return <Link className="saved-nav-link" href="/saved" aria-label={`Saved items${count ? `, ${count} saved` : ""}`}>
    <Heart size={18}/><span className="saved-nav-text">Saved items</span>{count > 0 && <span className="saved-badge">{count}</span>}
  </Link>;
}

/** Add / remove button used on product cards and the product page. */
export function SaveButton({ productId, variantId, className = "" }: { productId: string; variantId?: string; className?: string }) {
  const { isSaved, toggle, ready } = useSavedItems();
  const id = variantId ?? NO_VARIANT; // products without variants can still be saved
  const saved = ready && isSaved(productId, id);
  return <button type="button" className={`save-button ${saved ? "is-saved" : ""} ${className}`} aria-pressed={saved} onClick={() => toggle(productId, id)}>
    <Heart size={15} fill={saved ? "currentColor" : "none"}/> {saved ? "Saved" : "Save"}
  </button>;
}
