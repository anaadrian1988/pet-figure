import { useEffect } from "react";
import type { PortraitOptions } from "./portraitOptions";
import { browserStore } from "./browserStore";
import { MAX_QUANTITY } from "./money";

/**
 * The portraits in the cart. They live apart from the figure stickers and cards (lib/cart.ts) because they have no
 * maker yet: the checkout stays closed while there is one in the cart (app/cart/actions.ts).
 */
export type PortraitItem = {
  key: string;
  themeId: string;
  name: string;
  /** The choices, as the buyer reads them: "4 tiles, 20 × 20 cm, black frame". */
  detail: string;
  /** The scenes of a pack that were kept. */
  scenes: string[];
  /** Up to four small copies. */
  pictures: string[];
  quantity: number;
  /** Saved only on explicit request. Generated previews, never the source upload. Older carts have only thumbnails. */
  preview?: { sources: readonly string[]; options: PortraitOptions; expires: number };
};

const isItem = (item: unknown): item is PortraitItem => {
  const { key, themeId, name, detail, scenes, pictures, quantity } = (item ?? {}) as Partial<PortraitItem>;
  return [key, themeId, name, detail].every((text) => typeof text === "string") && Array.isArray(scenes) &&
    Array.isArray(pictures) && pictures.every((src) => typeof src === "string" && src.startsWith("data:image/")) &&
    Number.isInteger(quantity) && quantity! > 0 && quantity! <= MAX_QUANTITY;
};

const EMPTY: PortraitItem[] = [];
const store = browserStore<PortraitItem[]>("unboxd:portraits:v1", EMPTY, (stored) => (Array.isArray(stored) ? stored.filter(isItem) : EMPTY));

export function usePortraits() {
  const items = store.useValue();
  useEffect(() => {
    if (!items?.some((item) => item.preview)) return;
    const prune = () => {
      const current = store.read();
      const kept = current.filter((item) => !item.preview || item.preview.expires > Date.now());
      if (kept.length !== current.length) store.write(kept);
    };
    prune();
    window.addEventListener("focus", prune);
    return () => window.removeEventListener("focus", prune);
  }, [items]);
  return items;
}

export const editHref = (item: PortraitItem) => `/portrait/${encodeURIComponent(item.themeId)}?edit=${encodeURIComponent(item.key)}`;
export const countPortraits = (items: readonly PortraitItem[]) => items.reduce((sum, item) => sum + item.quantity, 0);

export function savePortrait(item: Omit<PortraitItem, "key" | "quantity">, key?: string) {
  const current = store.read();
  if (key && !current.some((entry) => entry.key === key)) return false;
  return store.writePersisted(key
    ? current.map((entry) => entry.key === key ? { ...entry, ...item } : entry)
    : [...current, { ...item, key: crypto.randomUUID(), quantity: 1 }]);
}

/** A quantity of 0 removes the item. */
export const setPortraitQuantity = (key: string, quantity: number) =>
  store.write(store.read().flatMap((item) => (item.key !== key ? [item] : quantity > 0 ? [{ ...item, quantity }] : [])));
