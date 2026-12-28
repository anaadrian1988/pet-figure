import { validTone } from "./portraitEffects";
import { BORDERS, type Crop } from "./portraitPictures";
import type { CatalogueId } from "./catalogue";

/** Single-picture gifts. Packs are always wall tiles. */
export const PRODUCTS = [
  { id: "print", name: "Framed print", item: "portrait-print" },
  { id: "tile", name: "Wall tile", item: "portrait-tile" },
  { id: "pillow", name: "Pillow", item: "portrait-pillow" },
  { id: "mug", name: "Mug", item: "portrait-mug" },
  { id: "tshirt", name: "T-shirt", item: "portrait-apparel" },
  { id: "hoodie", name: "Hoodie", item: "portrait-apparel" },
  { id: "card", name: "Card", item: "portrait-card" },
  { id: "digital", name: "Digital", item: "portrait-digital" },
] as const satisfies readonly { id: string; name: string; item: CatalogueId }[];

/** The square size: a wall tile, in black or white only. */
export const TILE_SIZE = "20 × 20";
export const PRINT_SIZES = ["30 × 40", "40 × 60", "60 × 80"] as const;
export const CLOTHES_SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export const CLOTHES_COLOURS = ["White", "Black"] as const;
export const FRAME_COLOURS = ["black", "white", "oak"] as const;

export type PortraitOptions = {
  product: (typeof PRODUCTS)[number]["id"];
  printSize: (typeof PRINT_SIZES)[number];
  frame: (typeof FRAME_COLOURS)[number];
  clothesSize: (typeof CLOTHES_SIZES)[number];
  colour: (typeof CLOTHES_COLOURS)[number];
  omitted: number[];
  edits: Record<number, { crop: Crop; src: string }>;
};

export const defaults: PortraitOptions = {
  product: "print", printSize: "40 × 60", frame: "black", clothesSize: "M", colour: "White", omitted: [], edits: {},
};

export function shelfGift(id: string | null) {
  return PRODUCTS.find((gift) => gift.id === id && ["mug", "pillow", "tshirt"].includes(gift.id));
}

export function portraitHref(theme?: string, gift?: string, example?: number) {
  const params = new URLSearchParams();
  if (gift) params.set("gift", gift);
  if (example) params.set("example", String(example));
  return `/portrait${theme ? "/" + theme : ""}${params.size ? "?" + params : ""}`;
}

/** Stored data may come from an older app version or another tab. */
export function validOptions(value: PortraitOptions, count: number) {
  const validIndex = (index: number) => Number.isInteger(index) && index >= 0 && index < count;
  return value && PRODUCTS.some(({ id }) => value.product === id) &&
    PRINT_SIZES.includes(value.printSize) && FRAME_COLOURS.includes(value.frame) &&
    CLOTHES_SIZES.includes(value.clothesSize) && CLOTHES_COLOURS.includes(value.colour) &&
    Array.isArray(value.omitted) && value.omitted.every(validIndex) && value.omitted.length < count &&
    new Set(value.omitted).size === value.omitted.length && value.edits &&
    Object.entries(value.edits).every(([key, edit]) => validIndex(Number(key)) &&
      typeof edit?.src === "string" && edit.src.startsWith("data:image/jpeg;") && edit.crop && validTone(edit.crop) &&
      (edit.crop.fit === undefined || typeof edit.crop.fit === "boolean") &&
      (edit.crop.border === undefined || Object.hasOwn(BORDERS, edit.crop.border)) &&
      [edit.crop.x, edit.crop.y].every((v) => Number.isFinite(v) && v >= 0 && v <= 1) &&
      Number.isFinite(edit.crop.zoom) && edit.crop.zoom >= 1 && edit.crop.zoom <= 3);
}
