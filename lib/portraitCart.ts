import { useEffect } from "react";
import { getGift, getModel, giftText, lookOn, validGift, type GiftChoice, type GiftLook } from "./gifts";
import type { PortraitOptions } from "./portraitOptions";
import type { Crop } from "./portraitPictures";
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
  preview?: { sources: readonly string[]; options?: PortraitOptions; expires: number };
  /** Started with the product (/gifts): what it is, in place of the preview's `options`. */
  gift?: GiftChoice;
};
type NewItem = Omit<PortraitItem, "key" | "quantity">;

const isItem = (item: unknown): item is PortraitItem => {
  const { key, themeId, name, detail, scenes, pictures, quantity, preview, gift } = (item ?? {}) as Partial<PortraitItem>;
  return [key, themeId, name, detail].every((text) => typeof text === "string") && Array.isArray(scenes) &&
    Array.isArray(pictures) && pictures.every((src) => typeof src === "string" && src.startsWith("data:image/")) &&
    Number.isInteger(quantity) && quantity! > 0 && quantity! <= MAX_QUANTITY &&
    (gift === undefined || (validGift(gift) && !!preview?.sources?.[0]?.startsWith?.("data:image/")));
};

/**
 * Mugs, pillows and clothes used to be sold on the portrait's own page. One that was saved there becomes the same gift
 * from Mugs & more. Portraits stay in the cart for a week, so this can go a week after the gift page is live.
 */
function asGift(item: PortraitItem): PortraitItem {
  const old = item?.preview?.options as { product?: string; colour?: string; clothesSize?: string; edits?: Record<number, { crop?: Crop }> } | undefined;
  const kind = !item?.gift && getGift(old?.product ?? "");
  if (!kind || !item.preview) return item;
  const look = lookOn(getModel(kind, "classic"), { colour: old?.colour, size: old?.clothesSize } as Partial<GiftLook>);
  const crop = old?.edits?.[0]?.crop;
  const gift: GiftChoice = { kind: kind.id, ...look, place: kind.places?.[0] ?? "", style: item.themeId, name: "", crop: crop && { ...crop, border: undefined } };
  return { ...item, gift, detail: giftText(gift), pictures: [], preview: { sources: item.preview.sources, expires: item.preview.expires } };
}

const EMPTY: PortraitItem[] = [];
const store = browserStore<PortraitItem[]>("unboxd:portraits:v1", EMPTY, (stored) => (Array.isArray(stored) ? stored.map(asGift).filter(isItem) : EMPTY));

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

export const editHref = ({ gift, themeId, key }: PortraitItem) =>
  `${gift ? `/gifts/${gift.kind}` : `/portrait/${encodeURIComponent(themeId)}`}?edit=${encodeURIComponent(key)}`;
export const countPortraits = (items: readonly PortraitItem[]) => items.reduce((sum, item) => sum + item.quantity, 0);

/** When a preview that is saved now expires. */
export const daysFromNow = (days: number) => Date.now() + days * 86_400_000;

const add = (items: readonly NewItem[]) =>
  store.writePersisted([...store.read(), ...items.map((item) => ({ ...item, key: crypto.randomUUID(), quantity: 1 }))]);

export function savePortrait(item: NewItem, key?: string) {
  if (!key) return add([item]);
  const current = store.read();
  if (!current.some((entry) => entry.key === key)) return false;
  return store.writePersisted(current.map((entry) => entry.key === key ? { ...entry, ...item } : entry));
}

/** Several gifts at once: all of them are saved, or none. */
export const savePortraits = add;

/** A quantity of 0 removes the item. */
export const setPortraitQuantity = (key: string, quantity: number) =>
  store.write(store.read().flatMap((item) => (item.key !== key ? [item] : quantity > 0 ? [{ ...item, quantity }] : [])));
