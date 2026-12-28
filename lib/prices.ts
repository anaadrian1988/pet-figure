import type { CatalogueId } from "./catalogue";
import { PRINT_SIZES, PRODUCTS, type PortraitOptions } from "./portraitOptions";

/**
 * Every price on the site, in cents (299 = $2.99), the same in every country. To change one, edit it here and deploy.
 * Discounts on stickers and cards, and what delivery costs when it isn't free, are in lib/pricing.ts.
 */
export const PRICES_CENTS = {
  digital: 299,
  sticker: 399,
  card: 499,
} as const;

/** Portrait gifts, with delivery included (agreed 2026-12-28, section 5 of docs/unboxd-plan.md). A card pays delivery. */
const PORTRAIT_CENTS: Record<Exclude<PortraitOptions["product"], "print" | "tile">, number> = {
  pillow: 3900, mug: 2400, tshirt: 3400, hoodie: 5900, card: PRICES_CENTS.card, digital: PRICES_CENTS.digital,
};
const FRAMED_CENTS: Record<PortraitOptions["printSize"], number> = { "30 × 40": 4900, "40 × 60": 7900, "60 × 80": 9900 };
/** Each tile, when buying one, two, three… Six or more cost the last amount each. */
const TILE_CENTS = [2400, 2200, 2100, 2000, 1900, 1800];

export const tilesCents = (count: number) => count * TILE_CENTS[Math.min(Math.max(count, 1), TILE_CENTS.length) - 1];

/**
 * What a portrait costs, from its description ("Framed print, 40 × 60 cm, black frame") and, for a pack, its number of
 * tiles. The button that saves it and the cart both ask here, so they always show the same price.
 */
export function portraitCents(detail: string, tiles = 0) {
  if (tiles) return tilesCents(tiles);
  const id = PRODUCTS.find(({ name }) => detail.startsWith(name))?.id ?? "print";
  if (id === "tile") return tilesCents(1);
  if (id === "print") return FRAMED_CENTS[PRINT_SIZES.find((size) => detail.includes(size)) ?? "40 × 60"];
  return PORTRAIT_CENTS[id];
}

/** The homepage's price list: the lowest price of each product. Nothing yet for the storybooks. */
export const CATALOGUE_CENTS: Partial<Record<CatalogueId, number>> = {
  "portrait-digital": PORTRAIT_CENTS.digital,
  "portrait-tile": tilesCents(1),
  "portrait-print": FRAMED_CENTS["30 × 40"],
  "portrait-pillow": PORTRAIT_CENTS.pillow,
  "portrait-mug": PORTRAIT_CENTS.mug,
  "portrait-apparel": PORTRAIT_CENTS.tshirt,
  "portrait-card": PORTRAIT_CENTS.card,
  "figure-digital": PRICES_CENTS.digital,
  "figure-sticker": PRICES_CENTS.sticker,
  "figure-card": PRICES_CENTS.card,
};
