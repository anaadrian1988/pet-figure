import { zoneOf, type Country, type Zone } from "./countries";
import type { ShopProduct } from "./shop";

/**
 * Everything a finished design can be bought as, in the order buyers see it. The homepage's price list reads from it.
 * The gifts that start with the product (Mugs & more) have their own list in lib/gifts.ts.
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
  /** Its price is in the homepage's list under Mugs & more, so not here too. */
  withGifts?: true;
  /** Where it can be sent (section 4 of docs/unboxd-plan.md). Left out for downloads, which work everywhere. */
  sentTo?: readonly Zone[];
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
  "portrait-pillow": { gift: "portrait", name: "Pillow", withGifts: true, sentTo: NOT_CANADA },
  "portrait-mug": { gift: "portrait", name: "Mug", withGifts: true, sentTo: EVERYWHERE },
  "portrait-apparel": { gift: "portrait", name: "Apparel", withGifts: true, sentTo: EVERYWHERE },
  "portrait-card": { gift: "portrait", name: "Greeting card", short: "Card", sentTo: EVERYWHERE },

  "storybook-digital": { gift: "storybook", name: "Digital storybook", short: "Digital book" },
  "storybook-print": { gift: "storybook", name: "Printed storybook", short: "Printed book", sentTo: EVERYWHERE },

  "figure-digital": { gift: "action-figure", name: "Digital download", note: "PNG file", short: "Digital" },
  "figure-sticker": { gift: "action-figure", name: "Sticker", note: WITH_DOWNLOAD, sentTo: EVERYWHERE },
  "figure-card": { gift: "action-figure", name: "Greeting card", note: WITH_DOWNLOAD, short: "Card", sentTo: EVERYWHERE },
} as const satisfies Record<string, Item>;

export type CatalogueId = keyof typeof ITEMS;
export type CatalogueItem = Item & { id: CatalogueId };

export const CATALOGUE: readonly CatalogueItem[] =
  (Object.entries(ITEMS) as [CatalogueId, Item][]).map(([id, item]) => ({ id, ...item })).filter((item) => !item.off);

/** What a gift can be bought as. With a country, only what can be sent there; downloads are always included. */
export function itemsFor(gift: ShopProduct["id"], country: Country | null = null): CatalogueItem[] {
  return CATALOGUE.filter((item) => item.gift === gift && (!country || !item.sentTo || item.sentTo.includes(zoneOf(country))));
}
