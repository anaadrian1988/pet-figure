import type { CatalogueId } from "./catalogue";
import type { Zone } from "./countries";
import { getGift, getModel, type GiftChoice } from "./gifts";
import type { PortraitItem } from "./portraitCart";
import { PRODUCTS } from "./portraitOptions";

type Delivery = { maker: "merchOne" | "Printful" | "Prodigi" | "Print.one" | "Thanks.io"; days: [number, number] };

/**
 * How long a portrait takes to arrive: earliest and latest, in days after the order, weekends included.
 * merchOne: its published times (3 working days to make, then 3 to 8 on the road in Europe, 5 to the UK, 4 in the US).
 * The others are EXAMPLES until their accounts exist. Printful's API can then give live dates in the cart;
 * merchOne's gives only the price, so its times stay here. Which maker prints what: section 4 of docs/unboxd-plan.md.
 */
const merchOne: Partial<Record<Zone, Delivery>> = {
  Europe: { maker: "merchOne", days: [8, 15] },
  UK: { maker: "merchOne", days: [10, 13] },
  US: { maker: "merchOne", days: [9, 11] },
};
const printful: Record<Zone, Delivery> = {
  Europe: { maker: "Printful", days: [7, 13] },
  UK: { maker: "Printful", days: [7, 13] },
  US: { maker: "Printful", days: [7, 13] },
  Canada: { maker: "Printful", days: [9, 16] },
};

const PORTRAITS: Partial<Record<CatalogueId, Partial<Record<Zone, Delivery>>>> = {
  "portrait-tile": { ...merchOne, Canada: { maker: "Prodigi", days: [9, 16] } },
  "portrait-print": { ...merchOne, Canada: printful.Canada },
  "portrait-pillow": { Europe: merchOne.Europe, UK: { maker: "Prodigi", days: [5, 9] }, US: printful.US },
  "portrait-mug": printful,
  "portrait-apparel": printful,
  "portrait-card": {
    Europe: { maker: "Print.one", days: [5, 9] },
    UK: { maker: "Print.one", days: [5, 9] },
    US: { maker: "Thanks.io", days: [5, 9] },
    Canada: { maker: "Print.one", days: [9, 16] },
  },
};

/** Nothing for a download, or where a product isn't sent. */
export const deliveryFor = (id: CatalogueId, zone: Zone) => PORTRAITS[id]?.[zone];

/** The same for a gift that started with the product. The maker is in lib/gifts.ts. */
export function giftDelivery({ kind, model }: Pick<GiftChoice, "kind" | "model">, zone: Zone): Delivery | undefined {
  const gift = getGift(kind);
  const maker = gift && getModel(gift, model).made[zone]?.[0];
  if (maker === "merchOne") return merchOne[zone];
  if (maker === "Printful") return printful[zone];
  return maker && { maker, days: zone === "Canada" ? [9, 16] : [5, 9] };
}

/** How something in the cart is delivered. Nothing where it isn't sent. */
export const deliveryOf = (item: PortraitItem, zone: Zone) => (item.gift ? giftDelivery(item.gift, zone) : deliveryFor(portraitProduct(item), zone));

/** What a portrait in the cart is. Its description starts with the name of the product. */
export const portraitProduct = ({ scenes, detail }: PortraitItem): CatalogueId =>
  scenes.length ? "portrait-tile" : PRODUCTS.find(({ name }) => detail.startsWith(name))?.item ?? "portrait-print";

/** Everything from one maker arrives together. */
export function portraitParcels(items: readonly PortraitItem[], zone: Zone) {
  const parcels = new Map<string, { names: string[]; days: [number, number] }>();
  for (const item of items) {
    const delivery = deliveryOf(item, zone);
    if (!delivery) continue;
    const name = item.scenes.length ? "Wall tile" : item.detail.split(",")[0];
    const { names, days } = parcels.get(delivery.maker) ?? { names: [], days: delivery.days };
    parcels.set(delivery.maker, {
      names: names.includes(name) ? names : [...names, name],
      days: [Math.max(days[0], delivery.days[0]), Math.max(days[1], delivery.days[1])],
    });
  }
  return [...parcels.values()];
}
