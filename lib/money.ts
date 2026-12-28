import type { Zone } from "./countries";

/** Shown for a gift that has no price in lib/prices.ts. Never a checkout amount. */
export const GIFT_PRICE_PLACEHOLDER = "$00";

/** Price rules used on the server and in the browser. The prices themselves are in lib/prices.ts. */
export const PRICE_CURRENCY = "usd";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: PRICE_CURRENCY.toUpperCase() });

/** Human-readable price, e.g. 299 → "$2.99", and "$1" instead of "$1.00" when `short`. */
export function formatPrice(cents: number, short = false) {
  const price = currency.format(cents / 100);
  return short ? price.replace(/\.00$/, "") : price;
}

/** The most of one design a buyer can order at once. */
export const MAX_QUANTITY = 50;

export type Product = {
  name: string;
  price: string;
  cents: number;
  detail: string;
  /** Buying at least `from` of this product, in any mix of designs, takes `off` cents from each. */
  many?: { from: number; off: number };
  /** Printed products: who makes it for each zone, and what shipping costs. */
  shipping?: Record<Zone, ShippingRate>;
};

export type ShippingRate = {
  maker: "Prodigi" | "Gooten";
  /** Cents for the first one in a parcel, and for each one after it. */
  first: number;
  more: number;
  /** Earliest and latest delivery, in days after the order. */
  days: [number, number];
};

/** The price of one when buying this many, and what that saves on all of them. */
export function priceFor({ cents, many }: Product, quantity: number) {
  const off = many && quantity >= many.from ? many.off : 0;
  return { each: cents - off, total: (cents - off) * quantity, saved: off * quantity };
}

export type Parcel = { names: string[]; cents: number; days: [number, number] };

/**
 * Shipping for a whole order. Everything from one maker travels in one parcel and is charged like Prodigi does:
 * the highest first-item rate once, then the smaller rate for every other item.
 */
export function shippingFor(lines: readonly { product: Product; quantity: number }[], zone: Zone): { cents: number; parcels: Parcel[] } {
  const byMaker = new Map<string, { name: string; quantity: number; rate: ShippingRate }[]>();
  for (const { product, quantity } of lines) {
    const rate = product.shipping?.[zone];
    if (rate && quantity > 0) byMaker.set(rate.maker, [...(byMaker.get(rate.maker) ?? []), { name: product.name, quantity, rate }]);
  }
  const parcels = [...byMaker.values()].map((group): Parcel => {
    const first = group.reduce((a, b) => (b.rate.first > a.rate.first ? b : a));
    return {
      names: group.map((line) => line.name),
      cents: group.reduce((sum, line) => sum + line.quantity * line.rate.more, first.rate.first - first.rate.more),
      days: [Math.max(...group.map((line) => line.rate.days[0])), Math.max(...group.map((line) => line.rate.days[1]))],
    };
  });
  return { cents: parcels.reduce((sum, parcel) => sum + parcel.cents, 0), parcels };
}

const dates = (month: "long" | "short") => new Intl.DateTimeFormat("en-US", { month, day: "numeric", timeZone: "UTC" });

/** When a parcel arrives if it is ordered on `from`, e.g. "January 6 – 9", or "Jan 6 – 9" when `short`. */
export function deliveryDates(from: string | Date, [first, last]: [number, number], short = false) {
  const after = (days: number) => new Date(new Date(from).getTime() + days * 86_400_000);
  return dates(short ? "short" : "long").formatRange(after(first), after(last));
}
