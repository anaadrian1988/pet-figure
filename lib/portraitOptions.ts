import type { Crop } from "./portraitPictures";
import type { CatalogueId } from "./catalogue";

/** Single-picture gifts. Packs use wall tiles instead. */
export const PRODUCTS = [
  { id: "print", name: "Framed print", item: "portrait-print" },
  { id: "pillow", name: "Pillow", item: "portrait-pillow" },
  { id: "mug", name: "Mug", item: "portrait-mug" },
  { id: "tshirt", name: "T-shirt", item: "portrait-apparel" },
  { id: "hoodie", name: "Hoodie", item: "portrait-apparel" },
  { id: "card", name: "Card", item: "portrait-card" },
  { id: "digital", name: "Digital", item: "portrait-digital" },
] as const satisfies readonly { id: string; name: string; item: CatalogueId }[];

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
