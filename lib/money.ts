/** Price rules used on the server and in the browser. The prices themselves are in lib/pricing.ts. */
export const PRICE_CURRENCY = "usd";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: PRICE_CURRENCY.toUpperCase() });

/** Human-readable price, e.g. 299 → "$2.99", and "$1" instead of "$1.00" when `short`. */
export function formatPrice(cents: number, short = false) {
  const price = currency.format(cents / 100);
  return short ? price.replace(/\.00$/, "") : price;
}

export type Product = {
  name: string;
  price: string;
  cents: number;
  detail: string;
  /** Buying at least `from` of this product, in any mix of designs, takes `off` cents from each. */
  many?: { from: number; off: number };
};

/** The price of one when buying this many, and what that saves on all of them. */
export function priceFor({ cents, many }: Product, quantity: number) {
  const off = many && quantity >= many.from ? many.off : 0;
  return { each: cents - off, total: (cents - off) * quantity, saved: off * quantity };
}
