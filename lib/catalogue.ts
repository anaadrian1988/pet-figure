import { zoneOf, type Country, type Zone } from "./countries";
import type { ShopProduct } from "./shop";

/**
 * Everything a finished design can be bought as, in the order buyers see it. The homepage reads from this list.
 * To add a product, add it here and give it an icon in components/home/GiftPricing.tsx (the type check asks for it).
 * To hide one everywhere without losing it, add `off: true`.
 */
type Item = {
  gift: ShopProduct["id"];
  name: string;
  /** The small line under the name in the prices. */
  note?: string;
  /** A shorter name for the gift cards, when `name` is too long there. */
  short?: string;
  /** Where it can be sent (section 4 of docs/unboxd-plan.md). Left out for downloads, which work everywhere. */
  sentTo?: readonly Zone[];
  /** Delivery is included in every other price. An order with only these pays for it. */
  paysDelivery?: true;
  off?: boolean;
};

const EVERYWHERE = ["Europe", "UK", "US", "Canada"] as const satisfies readonly Zone[];
/** No maker found in Canada yet. */
const NOT_CANADA = ["Europe", "UK", "US"] as const satisfies readonly Zone[];
const WITH_DOWNLOAD = "Includes the digital download";

/** The ids are stable. Never rename an existing one. */
const ITEMS = {
  "portrait-digital": { gift: "portrait", name: "Digital download", short: "Digital" },
  "portrait-tile": { gift: "portrait", name: "Wall tile", note: "Sticks on, no nails needed", sentTo: EVERYWHERE },
  "portrait-print": { gift: "portrait", name: "Framed print", note: "Black, white or oak", sentTo: EVERYWHERE },
  "portrait-pillow": { gift: "portrait", name: "Pillow", sentTo: NOT_CANADA },
  "portrait-mug": { gift: "portrait", name: "Mug", sentTo: EVERYWHERE },
  "portrait-apparel": { gift: "portrait", name: "Apparel", sentTo: EVERYWHERE },
  "portrait-card": { gift: "portrait", name: "Greeting card", short: "Card", sentTo: EVERYWHERE, paysDelivery: true },

  "storybook-digital": { gift: "storybook", name: "Digital storybook", short: "Digital book" },
  "storybook-print": { gift: "storybook", name: "Printed storybook", short: "Printed book", sentTo: EVERYWHERE },

  "figure-digital": { gift: "action-figure", name: "Digital download", note: "PNG file", short: "Digital" },
  "figure-sticker": { gift: "action-figure", name: "Sticker", note: WITH_DOWNLOAD, sentTo: EVERYWHERE, paysDelivery: true },
  "figure-card": { gift: "action-figure", name: "Greeting card", note: WITH_DOWNLOAD, short: "Card", sentTo: EVERYWHERE, paysDelivery: true },
} as const satisfies Record<string, Item>;

export type CatalogueId = keyof typeof ITEMS;
export type CatalogueItem = Item & { id: CatalogueId };

export const CATALOGUE: readonly CatalogueItem[] =
  (Object.entries(ITEMS) as [CatalogueId, Item][]).map(([id, item]) => ({ id, ...item })).filter((item) => !item.off);

/** Sent with free delivery, and it makes the delivery of the whole order free. */
export function hasFreeDelivery(id: CatalogueId) {
  const item: Item = ITEMS[id];
  return !!item.sentTo && !item.paysDelivery;
}

/** What a gift can be bought as. With a country, only what can be sent there; downloads are always included. */
export function itemsFor(gift: ShopProduct["id"], country: Country | null = null): CatalogueItem[] {
  return CATALOGUE.filter((item) => item.gift === gift && (!country || !item.sentTo || item.sentTo.includes(zoneOf(country))));
}
