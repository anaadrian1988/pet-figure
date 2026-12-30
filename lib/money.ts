import { zoneOf, type Country, type Zone } from "./countries";

/** Shown for a gift that has no price in lib/prices.ts. Never a checkout amount. */
export const GIFT_PRICE_PLACEHOLDER = "$00";

/* Price rules used on the server and in the browser. The prices themselves are in lib/prices.ts. */

/** What buyers pay in, as Stripe writes them. */
export type Currency = "usd" | "eur" | "gbp" | "cad" | "ron";
/** One amount in every currency, in its smallest unit: 299 is $2.99. */
export type Money = Readonly<Record<Currency, number>>;

/** Romania pays in lei, the UK in pounds, Canada in its dollars and the rest of Europe in euros. Everyone else pays in US dollars. */
export function currencyOf(country: Country | null): Currency {
  if (country === "RO") return "ron";
  if (country === "GB") return "gbp";
  if (country === "CA") return "cad";
  return country && zoneOf(country) === "Europe" ? "eur" : "usd";
}

const amounts = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const SIGNS = { usd: "$", eur: "€", gbp: "£", cad: "CA$" };

/** "$2.99", "€2.99", "£2.49", "CA$4.49" or "14.99 lei", and "$24" instead of "$24.00" when `short`. */
export function formatPrice(cents: number, currency: Currency, short = false) {
  const amount = amounts.format(cents / 100).replace(short ? /\.00$/ : "", "");
  return currency === "ron" ? `${amount}\u00a0lei` : SIGNS[currency] + amount;
}

/** The most of one design a buyer can order at once. */
export const MAX_QUANTITY = 50;

export type Product = {
  name: string;
  price: Money;
  detail: string;
  /** Buying at least `from` of this product, in any mix of designs, takes `off` from each. */
  many?: { from: number; off: Money };
  /** Printed products: who makes it for each zone, and what shipping costs. */
  shipping?: Record<Zone, ShippingRate>;
};

export type ShippingRate = {
  maker: "Prodigi" | "Gooten";
  /** For the first one in a parcel, and for each one after it. */
  first: Money;
  more: Money;
  /** Earliest and latest delivery, in days after the order. */
  days: [number, number];
};

/** The price of one when buying this many, and what that saves on all of them. */
export function priceFor({ price, many }: Product, quantity: number, currency: Currency) {
  const off = many && quantity >= many.from ? many.off[currency] : 0;
  const each = price[currency] - off;
  return { each, total: each * quantity, saved: off * quantity };
}

export type Parcel = { names: string[]; cents: number; days: [number, number] };

/**
 * Shipping for a whole order. Everything from one maker travels in one parcel and is charged like Prodigi does:
 * the highest first-item rate once, then the smaller rate for every other item.
 */
export function shippingFor(lines: readonly { product: Product; quantity: number }[], zone: Zone, currency: Currency): { cents: number; parcels: Parcel[] } {
  const byMaker = new Map<string, { name: string; quantity: number; rate: ShippingRate }[]>();
  for (const { product, quantity } of lines) {
    const rate = product.shipping?.[zone];
    if (rate && quantity > 0) byMaker.set(rate.maker, [...(byMaker.get(rate.maker) ?? []), { name: product.name, quantity, rate }]);
  }
  const parcels = [...byMaker.values()].map((group): Parcel => {
    const first = group.reduce((a, b) => (b.rate.first[currency] > a.rate.first[currency] ? b : a));
    return {
      names: group.map((line) => line.name),
      cents: group.reduce((sum, line) => sum + line.quantity * line.rate.more[currency], first.rate.first[currency] - first.rate.more[currency]),
      days: [Math.max(...group.map((line) => line.rate.days[0])), Math.max(...group.map((line) => line.rate.days[1]))],
    };
  });
  return { cents: parcels.reduce((sum, parcel) => sum + parcel.cents, 0), parcels };
}

const dates = (month: "long" | "short") => new Intl.DateTimeFormat("en-US", { month, day: "numeric", timeZone: "UTC" });

/** When a parcel arrives if it is ordered on `from`, e.g. "January 6 – 9", or "Jan 6 – 9" when `short`. */
export function deliveryDates(from: string | Date, [first, last]: [number, number], short = false) {
  const after = (days: number) => new Date(new Date(from).getTime() + days * 86_400_000);
  // The server writes thin spaces around the dash and browsers normal ones, and a page needs the same text from both.
  return dates(short ? "short" : "long").formatRange(after(first), after(last)).replaceAll("\u2009", " ");
}
