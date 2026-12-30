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
 * To change a price, edit it here and deploy. Discounts on stickers and cards are in lib/pricing.ts.
 */
export const PRICES = {
  digital: money(2.99, 2.99, 2.49, 4.49, 14.99),
  sticker: money(3.99, 3.99, 3.29, 5.99, 19.99),
  card: money(4.99, 4.99, 3.99, 6.99, 24.99),
} as const;

/**
 * One delivery fee for the whole order, whatever is in it, and free from an amount (agreed 2026-12-30, section 5 of
 * docs/unboxd-plan.md). So a price under `freeFrom` has no delivery in it, and one above it has.
 */
const DELIVERY = { fee: money(4.99, 4.99, 3.99, 6.99, 19.99), freeFrom: money(50, 50, 40, 70, 200) };

/** What delivery costs when the gifts together cost `total`. 0 when it is free. */
export const deliveryFee = (total: number, currency: Currency) => (total < DELIVERY.freeFrom[currency] ? DELIVERY.fee[currency] : 0);
/** "€4.99 delivery" or "Free delivery", for gifts of this total. */
export function deliveryText(total: number, currency: Currency) {
  const fee = deliveryFee(total, currency);
  return `${fee ? formatPrice(fee, currency, true) : "Free"} delivery`;
}
/** "€50" */
export const freeDeliveryFrom = (currency: Currency) => formatPrice(DELIVERY.freeFrom[currency], currency, true);
/** What is still missing for free delivery. 0 when it is free. */
export const untilFreeDelivery = (total: number, currency: Currency) => Math.max(DELIVERY.freeFrom[currency] - total, 0);

/** Portrait gifts. */
const PORTRAITS: Record<Exclude<PortraitOptions["product"], "print" | "tile">, Money> = {
  pillow: money(29, 29, 23, 42, 129),
  mug: money(15, 15, 12, 22, 69),
  tshirt: money(22, 22, 18, 32, 99),
  hoodie: money(44, 44, 35, 62, 189),
  card: PRICES.card,
  digital: PRICES.digital,
};
const FRAMED: Record<PortraitOptions["printSize"], Money> = {
  "30 × 40": money(44, 44, 35, 62, 149),
  "40 × 60": money(79, 79, 65, 115, 279),
  "60 × 80": money(99, 99, 79, 139, 379),
};
/** One tile, two tiles, three… Each one more costs less than the one before. */
const TILES = [
  money(19, 19, 15, 27, 79), money(37, 37, 29, 53, 155), money(55, 55, 43, 79, 229),
  money(71, 71, 56, 102, 299), money(86, 86, 68, 123, 369), money(99, 99, 79, 142, 435),
];

/** What this many tiles cost together. Above the longest list, each one costs as much as in the largest set. */
export function tilesPrice(count: number, currency: Currency) {
  const most = TILES.length;
  if (count > most) return Math.round((TILES[most - 1][currency] / most) * count);
  return count > 0 ? TILES[count - 1][currency] : 0;
}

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
const SPECIAL_MUG = money(19, 19, 15, 27, 79);
const SPECIAL_SHIRT = money(29, 29, 23, 42, 119);
/**
 * The gifts of lib/gifts.ts. The basic types are cheap on purpose (2026-12-30): we advertise with
 * "Gifts made affordable". The others cost us more. A type that isn't here shows $00, so nothing is sold too cheap by mistake.
 */
const GIFTS: Record<string, GiftPrices> = {
  mug: { inside: PORTRAITS.mug, classic: PORTRAITS.mug, heart: PORTRAITS.mug, magic: SPECIAL_MUG, enamel: SPECIAL_MUG, porcelain: SPECIAL_MUG },
  tshirt: { classic: PORTRAITS.tshirt, soft: SPECIAL_SHIRT, organic: SPECIAL_SHIRT, washed: SPECIAL_SHIRT },
  hoodie: { classic: PORTRAITS.hoodie, premium: money(59, 59, 49, 85, 249) },
  pillow: {
    "pillow, 30 × 30 cm": PORTRAITS.pillow, "pillow, 40 × 40 cm": PORTRAITS.pillow, "pillow, 60 × 60 cm": money(34, 34, 28, 48, 149),
    satin: PORTRAITS.pillow,
  },
  glass: money(29, 29, 23, 42, 129),
  blanket: {
    "fleece, 100 × 70 cm": money(34, 34, 28, 48, 149),
    "fleece, 150 × 100 cm": money(55, 55, 45, 79, 239),
    "fleece, 200 × 150 cm": money(75, 75, 62, 109, 319),
    "plush, 100 × 70 cm": money(59, 59, 49, 85, 249),
    "plush, 150 × 100 cm": money(79, 79, 65, 115, 339),
    "plush, 200 × 150 cm": money(125, 125, 105, 179, 529),
  },
  bowl: money(44, 44, 35, 62, 189),
  "treat-jar": money(34, 34, 28, 48, 149),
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
/** The lowest price of a gift, and whether another type or size sold there costs more. */
export function lowestGiftPrice({ id, models }: GiftKind, currency: Currency) {
  const all = models.flatMap(({ id: model, sizes = [""] }) => sizes.map((size) => giftPrice({ kind: id, model, size }, currency)));
  const amount = Math.min(...all);
  return { amount, from: all.some((price) => price > amount) };
}
/** For the gift cards: "39 €", or "From 39 €" when the types and sizes sold there differ in price. */
export function giftPriceFrom(kind: GiftKind, currency: Currency) {
  const { amount, from } = lowestGiftPrice(kind, currency);
  return `${from ? "From " : ""}${giftPriceText(amount, currency)}`;
}

/** The homepage's price list: the lowest price of each product, with `from` where a bigger size costs more. Nothing yet for the storybooks. */
export const CATALOGUE_PRICES: Partial<Record<CatalogueId, Money & { from?: true }>> = {
  "portrait-digital": PORTRAITS.digital,
  "portrait-tile": TILES[0],
  "portrait-print": { ...FRAMED["30 × 40"], from: true },
  "portrait-pillow": PORTRAITS.pillow,
  "portrait-mug": PORTRAITS.mug,
  "portrait-apparel": PORTRAITS.tshirt,
  "portrait-card": PORTRAITS.card,
  "figure-digital": PRICES.digital,
  "figure-sticker": PRICES.sticker,
  "figure-card": PRICES.card,
};
