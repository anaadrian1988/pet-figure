import { zoneOf, type Country, type Zone } from "./countries";
import type { ShopProduct } from "./shop";

/**
 * Everything a finished design can be bought as, in the order buyers see it.
 * The gifts that start with the product (Photo gifts) have their own list in lib/gifts.ts.
 * To hide one everywhere without losing it, add `off: true`.
 */
type Item = {
  gift: ShopProduct["id"];
  name: string;
  /** A shorter name for the gift cards, when `name` is too long there. */
  short?: string;
  /** Where it can be sent (section 4 of docs/unboxd-plan.md). Left out for downloads, which work everywhere. */
  sentTo?: readonly Zone[];
  off?: boolean;
};

const EVERYWHERE = ["Europe", "UK", "US", "Canada"] as const satisfies readonly Zone[];

/** The ids are stable. Never rename an existing one. */
const ITEMS = {
  "portrait-digital": { gift: "portrait", name: "Digital download", short: "Digital" },
  "portrait-tile": { gift: "portrait", name: "Wall tile", sentTo: EVERYWHERE },
  "portrait-print": { gift: "portrait", name: "Framed print", sentTo: EVERYWHERE },
  "portrait-card": { gift: "portrait", name: "Greeting card", short: "Card", sentTo: EVERYWHERE },

  "storybook-digital": { gift: "storybook", name: "Digital storybook", short: "Digital book" },
  "storybook-print": { gift: "storybook", name: "Printed storybook", short: "Printed book", sentTo: EVERYWHERE },

  "figure-digital": { gift: "action-figure", name: "Digital download", short: "Digital" },
  "figure-sticker": { gift: "action-figure", name: "Sticker", sentTo: EVERYWHERE },
  "figure-card": { gift: "action-figure", name: "Greeting card", short: "Card", sentTo: EVERYWHERE },
} as const satisfies Record<string, Item>;

export type CatalogueId = keyof typeof ITEMS;
export type CatalogueItem = Item & { id: CatalogueId };

export const CATALOGUE: readonly CatalogueItem[] =
  (Object.entries(ITEMS) as [CatalogueId, Item][]).map(([id, item]) => ({ id, ...item })).filter((item) => !item.off);

/** What a gift can be bought as. With a country, only what can be sent there; downloads are always included. */
export function itemsFor(gift: ShopProduct["id"], country: Country | null = null): CatalogueItem[] {
  return CATALOGUE.filter((item) => item.gift === gift && (!country || !item.sentTo || item.sentTo.includes(zoneOf(country))));
}
