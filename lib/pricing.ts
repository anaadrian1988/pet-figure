import "server-only";
import type { Zone } from "./countries";
import type { Delivery, Product } from "./money";
import { money, PRICES } from "./prices";
import type { FigureFormat } from "./shop";

/** The discounts, and who makes stickers and cards. The prices are in lib/prices.ts, which the browser reads too. */

/** The digital download in US cents, for the daily email's revenue and the free-preview budget. */
export const PRICE_AMOUNT = PRICES.digital.usd;

/* ---------------------------------------- Discounts ---------------------------------------- */

/** Three or more stickers, or three or more cards, in any mix of designs: $1, €1, £1, CA$1.50 or 5 lei off each. */
const MANY_PRINTS = { from: 3, off: money(1, 1, 1, 1.5, 5) };

/* ---------------------------------------- Delivery ----------------------------------------
 * What a buyer pays for delivery is in lib/prices.ts. Here: who makes stickers and cards, and how long they take.
 * EXAMPLE DAYS until the Prodigi and Gooten accounts exist. While this is true, printed products can only be ordered in
 * Stripe's test mode (app/cart/actions.ts). Before setting it to false: put in the real days, and check that the fee
 * covers what these makers charge us for delivery.
 */
export const SHIPPING_IS_EXAMPLE = true;

const DELIVERY: Record<"sticker" | "card", Record<Zone, Delivery>> = {
  sticker: {
    Europe: { maker: "Prodigi", days: [7, 12] },
    UK: { maker: "Prodigi", days: [5, 9] },
    US: { maker: "Gooten", days: [6, 11] },
    Canada: { maker: "Prodigi", days: [7, 12] },
  },
  card: {
    Europe: { maker: "Prodigi", days: [7, 12] },
    UK: { maker: "Prodigi", days: [5, 9] },
    US: { maker: "Prodigi", days: [7, 12] },
    Canada: { maker: "Prodigi", days: [7, 12] },
  },
};

/* ---------------------------------------- Products ---------------------------------------- */

// The print price includes the same figure PNG. Delivery is separate.
// Physical checkout will unlock that PNG only once the order is paid.
const printDetail = "Free digital download included";

const print = (name: string, id: keyof typeof DELIVERY): Product => ({
  name,
  price: PRICES[id],
  detail: printDetail,
  many: MANY_PRINTS,
  delivery: DELIVERY[id],
});

export const figureProducts: Record<FigureFormat, Product> = {
  Digital: { name: "Digital download", price: PRICES.digital, detail: "PNG file, no watermark" },
  Sticker: print("Sticker", "sticker"),
  Card: print("Greeting card", "card"),
};
