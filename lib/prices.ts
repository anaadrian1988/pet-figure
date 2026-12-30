import type { CatalogueId } from "./catalogue";
import { formatPrice, GIFT_PRICE_PLACEHOLDER, type Currency, type Money } from "./money";
import { PRINT_SIZES, PRODUCTS, type PortraitOptions } from "./portraitOptions";

/** One amount for each currency, always in this order: US dollar, euro, pound, Canadian dollar, Romanian leu. */
export const money = (usd: number, eur: number, gbp: number, cad: number, ron: number): Money => {
  const smallestUnit = (amount: number) => Math.round(amount * 100);
  return { usd: smallestUnit(usd), eur: smallestUnit(eur), gbp: smallestUnit(gbp), cad: smallestUnit(cad), ron: smallestUnit(ron) };
};

/**
 * Every price on the site. We set the amount in each currency ourselves, all at about the same level (lower in Romania, where
 * local shops ask less). The delivery country decides which one a buyer sees and pays (currencyOf in lib/money.ts).
 * To change a price, edit it here and deploy.
 * Discounts on stickers and cards, and what delivery costs when it isn't free, are in lib/pricing.ts.
 */
export const PRICES = {
  digital: money(2.99, 2.99, 2.49, 4.49, 14.99),
  sticker: money(3.99, 3.99, 3.29, 5.99, 19.99),
  card: money(4.99, 4.99, 3.99, 6.99, 24.99),
} as const;

/** Portrait gifts, with delivery included (agreed 2026-12-28, section 5 of docs/unboxd-plan.md). A card pays delivery. */
const PORTRAITS: Record<Exclude<PortraitOptions["product"], "print" | "tile">, Money> = {
  pillow: money(39, 39, 32, 55, 169),
  mug: money(24, 24, 19, 34, 99),
  tshirt: money(34, 34, 27, 49, 139),
  hoodie: money(59, 59, 49, 85, 249),
  card: PRICES.card,
  digital: PRICES.digital,
};
const FRAMED: Record<PortraitOptions["printSize"], Money> = {
  "30 × 40": money(49, 49, 39, 69, 169),
  "40 × 60": money(79, 79, 65, 115, 279),
  "60 × 80": money(99, 99, 79, 139, 379),
};
/** Each tile, when buying one, two, three… Six or more cost the last amount each. */
const TILES = [
  money(24, 24, 19, 34, 99), money(22, 22, 18, 32, 95), money(21, 21, 17, 30, 90),
  money(20, 20, 16, 29, 87), money(19, 19, 15, 27, 84), money(18, 18, 14, 26, 80),
];

export const tilesPrice = (count: number, currency: Currency) => count * TILES[Math.min(Math.max(count, 1), TILES.length) - 1][currency];

/**
 * What a portrait costs, from its description ("Framed print, 40 × 60 cm, black frame") and, for a pack, its number of
 * tiles. The button that saves it and the cart both ask here, so they always show the same price.
 */
export function portraitPrice(detail: string, currency: Currency, tiles = 0) {
  if (tiles) return tilesPrice(tiles, currency);
  const id = PRODUCTS.find(({ name }) => detail.startsWith(name))?.id ?? "print";
  if (id === "tile") return tilesPrice(1, currency);
  if (id === "print") return FRAMED[PRINT_SIZES.find((size) => detail.includes(size)) ?? "40 × 60"][currency];
  return PORTRAITS[id][currency];
}

/** The gifts of lib/gifts.ts, every model at the same price, with delivery included. A gift without a price here shows $00. */
const GIFTS: Partial<Record<string, Money>> = {
  mug: PORTRAITS.mug, tshirt: PORTRAITS.tshirt, hoodie: PORTRAITS.hoodie, pillow: PORTRAITS.pillow,
};
export const giftPrice = (kind: string, currency: Currency) => GIFTS[kind]?.[currency] ?? 0;
export const giftPriceText = (kind: string, currency: Currency, count = 1) =>
  GIFTS[kind] ? formatPrice(giftPrice(kind, currency) * count, currency, true) : GIFT_PRICE_PLACEHOLDER;

/** The homepage's price list: the lowest price of each product. Nothing yet for the storybooks. */
export const CATALOGUE_PRICES: Partial<Record<CatalogueId, Money>> = {
  "portrait-digital": PORTRAITS.digital,
  "portrait-tile": TILES[0],
  "portrait-print": FRAMED["30 × 40"],
  "portrait-pillow": PORTRAITS.pillow,
  "portrait-mug": PORTRAITS.mug,
  "portrait-apparel": PORTRAITS.tshirt,
  "portrait-card": PORTRAITS.card,
  "figure-digital": PRICES.digital,
  "figure-sticker": PRICES.sticker,
  "figure-card": PRICES.card,
};
