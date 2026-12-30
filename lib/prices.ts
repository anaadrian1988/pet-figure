import type { CatalogueId } from "./catalogue";
import type { GiftChoice, GiftKind } from "./gifts";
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
  pillow: money(34, 34, 27, 49, 149),
  mug: money(20, 20, 16, 29, 89),
  tshirt: money(27, 27, 22, 39, 119),
  hoodie: money(49, 49, 39, 69, 209),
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

/** One price for the whole gift, or one for each type ("magic") or type and size ("fleece, 100 × 70 cm"). */
type GiftPrices = Money | Record<string, Money>;
const SPECIAL_MUG = money(24, 24, 19, 34, 99);
const SPECIAL_SHIRT = money(34, 34, 27, 49, 139);
/**
 * The gifts of lib/gifts.ts, with delivery included. The basic types are cheap on purpose (2026-12-30): we advertise with
 * "Gifts made affordable". The others cost us more. A type that isn't here shows $00, so nothing is sold too cheap by mistake.
 */
const GIFTS: Record<string, GiftPrices> = {
  mug: { inside: PORTRAITS.mug, classic: PORTRAITS.mug, heart: PORTRAITS.mug, magic: SPECIAL_MUG, enamel: SPECIAL_MUG, porcelain: SPECIAL_MUG },
  tshirt: { classic: PORTRAITS.tshirt, soft: SPECIAL_SHIRT, organic: SPECIAL_SHIRT, washed: SPECIAL_SHIRT },
  hoodie: { classic: PORTRAITS.hoodie, premium: money(59, 59, 49, 85, 249) },
  pillow: {
    "pillow, 30 × 30 cm": PORTRAITS.pillow, "pillow, 40 × 40 cm": PORTRAITS.pillow, "pillow, 60 × 60 cm": money(39, 39, 32, 55, 169),
    satin: PORTRAITS.pillow,
  },
  glass: money(34, 34, 27, 49, 149),
  blanket: {
    "fleece, 100 × 70 cm": money(39, 39, 32, 55, 169),
    "fleece, 150 × 100 cm": money(55, 55, 45, 79, 239),
    "fleece, 200 × 150 cm": money(75, 75, 62, 109, 319),
    "plush, 100 × 70 cm": money(59, 59, 49, 85, 249),
    "plush, 150 × 100 cm": money(79, 79, 65, 115, 339),
    "plush, 200 × 150 cm": money(125, 125, 105, 179, 529),
  },
  bowl: money(49, 49, 39, 69, 209),
  "treat-jar": money(39, 39, 32, 55, 169),
};
const isOne = (prices: GiftPrices): prices is Money => "eur" in prices;

/** What a gift costs. 0 when it has no price here. */
export function giftPrice({ kind, model, size }: Pick<GiftChoice, "kind" | "model" | "size">, currency: Currency) {
  const prices = GIFTS[kind];
  if (!prices) return 0;
  return (isOne(prices) ? prices : prices[`${model}, ${size}`] ?? prices[model])?.[currency] ?? 0;
}
/** An amount of `giftPrice`, or several added up, as text. `$00` when there is no price yet. */
export const giftPriceText = (amount: number, currency: Currency) => (amount ? formatPrice(amount, currency, true) : GIFT_PRICE_PLACEHOLDER);
/** For a list of gifts: "39 €", or "From 39 €" when the types and sizes sold there differ in price. */
export function giftPriceFrom({ id, models }: GiftKind, currency: Currency) {
  const all = models.flatMap(({ id: model, sizes = [""] }) => sizes.map((size) => giftPrice({ kind: id, model, size }, currency)));
  const lowest = Math.min(...all);
  return `${all.some((price) => price > lowest) ? "From " : ""}${giftPriceText(lowest, currency)}`;
}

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
