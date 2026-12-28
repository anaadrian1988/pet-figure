import "server-only";
import type { Zone } from "./countries";
import type { Product, ShippingRate } from "./money";
import { money, PRICES } from "./prices";
import type { FigureFormat } from "./shop";

/** The discounts and shipping fees. The prices are in lib/prices.ts, which the browser reads too. */

/** The digital download in US cents, for the daily email's revenue and the free-preview budget. */
export const PRICE_AMOUNT = PRICES.digital.usd;

/* ---------------------------------------- Discounts ---------------------------------------- */

/** Three or more stickers, or three or more cards, in any mix of designs: $1, €1, £1, CA$1.50 or 5 lei off each. */
const MANY_PRINTS = { from: 3, off: money(1, 1, 1, 1.5, 5) };

/* ---------------------------------------- Shipping ----------------------------------------
 * EXAMPLE FEES until the Prodigi and Gooten accounts give real quotes. While this is true, printed products can only
 * be ordered in Stripe's test mode (app/cart/actions.ts). Replace every number below before setting it to false.
 * first: the first item in a parcel. more: each extra item. days: earliest and latest delivery after the order.
 */
export const SHIPPING_IS_EXAMPLE = true;

const UK_FIRST = money(3.9, 3.9, 3.2, 5.9, 19.9);
const US_FIRST = money(4.5, 4.5, 3.7, 6.5, 22.9);
const FIRST = money(4.9, 4.9, 4, 6.9, 24.9);
const MORE_STICKERS = money(0.4, 0.4, 0.3, 0.6, 2);
const MORE_CARDS = money(0.6, 0.6, 0.5, 0.9, 3);

const SHIPPING: Record<"sticker" | "card", Record<Zone, ShippingRate>> = {
  sticker: {
    Europe: { maker: "Prodigi", first: FIRST, more: MORE_STICKERS, days: [7, 12] },
    UK: { maker: "Prodigi", first: UK_FIRST, more: MORE_STICKERS, days: [5, 9] },
    US: { maker: "Gooten", first: US_FIRST, more: MORE_STICKERS, days: [6, 11] },
    Canada: { maker: "Prodigi", first: FIRST, more: MORE_STICKERS, days: [7, 12] },
  },
  card: {
    Europe: { maker: "Prodigi", first: FIRST, more: MORE_CARDS, days: [7, 12] },
    UK: { maker: "Prodigi", first: UK_FIRST, more: MORE_CARDS, days: [5, 9] },
    US: { maker: "Prodigi", first: FIRST, more: MORE_CARDS, days: [7, 12] },
    Canada: { maker: "Prodigi", first: FIRST, more: MORE_CARDS, days: [7, 12] },
  },
};

/* ---------------------------------------- Products ---------------------------------------- */

// The print price includes the same figure PNG. Shipping is separate.
// Physical checkout will unlock that PNG only once the order is paid.
const printDetail = "Free digital download included";

const print = (name: string, id: keyof typeof SHIPPING): Product => ({
  name,
  price: PRICES[id],
  detail: printDetail,
  many: MANY_PRINTS,
  shipping: SHIPPING[id],
});

export const figureProducts: Record<FigureFormat, Product> = {
  Digital: { name: "Digital download", price: PRICES.digital, detail: "PNG file, no watermark" },
  Sticker: print("Sticker", "sticker"),
  Card: print("Greeting card", "card"),
};
