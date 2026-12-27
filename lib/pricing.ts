import "server-only";
import type { Zone } from "./countries";
import { formatPrice, PRICE_CURRENCY, type Product, type ShippingRate } from "./money";
import type { FigureFormat } from "./shop";

export { formatPrice, PRICE_CURRENCY };

/**
 * Every price, discount and shipping fee on the site, in one place. Amounts are in cents (299 = $2.99).
 * The digital download price is also the amount Stripe charges, and it feeds the terms page,
 * the daily email's revenue and the free-preview budget. To change a price, edit it here and deploy.
 */

// Homepage mockup only. Never use a display placeholder as a checkout amount.
export const GIFT_PRICE_PLACEHOLDER = "$00";

export const PRICES_CENTS = {
  digital: 299,
  sticker: 399,
  card: 499,
} as const;

/** The digital download (unlock) price: shown on the pages and charged by Stripe. */
export const PRICE_AMOUNT = PRICES_CENTS.digital;
export const PRICE_LABEL = formatPrice(PRICE_AMOUNT);

/* ---------------------------------------- Discounts ---------------------------------------- */

/** Three or more stickers, or three or more cards, in any mix of designs: $1 off each. */
const MANY_PRINTS = { from: 3, off: 100 };

/* ---------------------------------------- Shipping ----------------------------------------
 * EXAMPLE FEES until the Prodigi and Gooten accounts give real quotes. While this is true, printed products can only
 * be ordered in Stripe's test mode (app/cart/actions.ts). Replace every number below before setting it to false.
 * first: the first item in a parcel. more: each extra item. days: earliest and latest delivery after the order.
 */
export const SHIPPING_IS_EXAMPLE = true;

const SHIPPING: Record<"sticker" | "card", Record<Zone, ShippingRate>> = {
  sticker: {
    Europe: { maker: "Prodigi", first: 490, more: 40, days: [7, 12] },
    UK: { maker: "Prodigi", first: 390, more: 40, days: [5, 9] },
    US: { maker: "Gooten", first: 450, more: 40, days: [6, 11] },
    Canada: { maker: "Prodigi", first: 490, more: 40, days: [7, 12] },
  },
  card: {
    Europe: { maker: "Prodigi", first: 490, more: 60, days: [7, 12] },
    UK: { maker: "Prodigi", first: 390, more: 60, days: [5, 9] },
    US: { maker: "Prodigi", first: 490, more: 60, days: [7, 12] },
    Canada: { maker: "Prodigi", first: 490, more: 60, days: [7, 12] },
  },
};

/* ---------------------------------------- Products ---------------------------------------- */

// The print price includes the same figure PNG. Shipping is separate.
// Physical checkout will unlock that PNG only once the order is paid.
const printDetail = "Free digital download included";

const print = (name: string, id: keyof typeof SHIPPING): Product => ({
  name,
  cents: PRICES_CENTS[id],
  price: formatPrice(PRICES_CENTS[id]),
  detail: printDetail,
  many: MANY_PRINTS,
  shipping: SHIPPING[id],
});

export const figureProducts: Record<FigureFormat, Product> = {
  Digital: { name: "Digital download", cents: PRICE_AMOUNT, price: PRICE_LABEL, detail: "PNG file, no watermark" },
  Sticker: print("Sticker", "sticker"),
  Card: print("Greeting card", "card"),
};
