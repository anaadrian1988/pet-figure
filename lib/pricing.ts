import "server-only";
import { formatPrice, PRICE_CURRENCY, type Product } from "./money";
import type { FigureFormat } from "./shop";

export { formatPrice, PRICE_CURRENCY };

/**
 * Every price on the site, in one place. Amounts are in cents (299 = $2.99).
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

/** Three or more stickers, or three or more cards, in any mix of designs: $1 off each. */
const MANY_PRINTS = { from: 3, off: 100 };

/** The digital download (unlock) price: shown on the pages and charged by Stripe. */
export const PRICE_AMOUNT = PRICES_CENTS.digital;
export const PRICE_LABEL = formatPrice(PRICE_AMOUNT);

// The print price includes the same figure PNG. Shipping is separate.
// Physical checkout will unlock that PNG only once the order is paid.
const printDetail = "Free digital download included";

const print = (name: string, cents: number): Product =>
  ({ name, cents, price: formatPrice(cents), detail: printDetail, many: MANY_PRINTS });

export const figureProducts: Record<FigureFormat, Product> = {
  Digital: { name: "Digital download", cents: PRICE_AMOUNT, price: PRICE_LABEL, detail: "PNG file, no watermark" },
  Sticker: print("Sticker", PRICES_CENTS.sticker),
  Card: print("Greeting card", PRICES_CENTS.card),
};
