import "server-only";

/**
 * The single source of truth for the unlock price.
 * STRIPE_UNIT_AMOUNT is in the smallest currency unit (cents): 299 = 2.99.
 * Both the price shown on the pages and the amount Stripe charges come from here.
 */
export const PRICE_AMOUNT = Number(process.env.STRIPE_UNIT_AMOUNT ?? 299);
export const PRICE_CURRENCY = (process.env.STRIPE_CURRENCY ?? "usd").toLowerCase();

if (!Number.isInteger(PRICE_AMOUNT) || PRICE_AMOUNT < 50) {
  throw new Error(`STRIPE_UNIT_AMOUNT must be a whole number of cents, at least 50 (got "${process.env.STRIPE_UNIT_AMOUNT}")`);
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: PRICE_CURRENCY.toUpperCase(),
});

export function formatPrice(cents: number) {
  return currency.format(cents / 100);
}

export const PRICE_LABEL = formatPrice(PRICE_AMOUNT);
