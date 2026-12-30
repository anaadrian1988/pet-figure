import { zoneOf, type Country, type Zone } from "./countries";
import { validTone } from "./portraitEffects";
import type { Crop } from "./portraitPictures";

/**
 * Gifts that start with the product (/gifts/mug): the visitor picks a gift and one of its models, then adds a photo.
 * Buyers see one list, with the same names, colours and sizes everywhere. Only `made` differs per region: who makes it.
 *
 * To add a model, add it here: its button, choices and price follow by themselves. Prices are in lib/prices.ts and the
 * drawings in components/gifts/GiftDrawing.tsx.
 * EXAMPLES until the makers' accounts exist: the models, their colours and sizes, and the makers below.
 */

/** `dark`: a drawing on it is printed in white. */
export const GIFT_COLOURS = {
  White: { hex: "#ffffff" }, Ivory: { hex: "#f3ecd9" }, Black: { hex: "#23211f", dark: true }, Grey: { hex: "#bdbab4" },
  Navy: { hex: "#22304f", dark: true }, Denim: { hex: "#67809c", dark: true }, Moss: { hex: "#5f6650", dark: true },
  Pink: { hex: "#f1c4cd" }, Red: { hex: "#d8323a" }, Blue: { hex: "#2f6fb5" }, Green: { hex: "#3f7d5a" }, Yellow: { hex: "#f2b929" },
} as const satisfies Record<string, { hex: string; dark?: true }>;
export type GiftColour = keyof typeof GIFT_COLOURS;

export type GiftDrawingId = "mug" | "mug-inside" | "heart-mug" | "enamel" | "whiskey" | "can" | "pint" | "wine" | "tee" | "fitted" | "boxy" | "hoodie" | "pillow" | "blanket" | "bowl" | "jar";

export type Maker = "merchOne" | "Printful" | "Prodigi";
/** Who makes a model in each region, and what they call it. A model with no maker in a region isn't shown there. */
type Made = Partial<Record<Zone, readonly [maker: Maker, product?: string]>>;
const everywhere = (...by: readonly [Maker, string?]): Made => ({ Europe: by, UK: by, US: by, Canada: by });
/** merchOne in Europe and the UK, Printful in the US and Canada. */
const shared = (merchOne: string, printful: string): Made =>
  ({ Europe: ["merchOne", merchOne], UK: ["merchOne", merchOne], US: ["Printful", printful], Canada: ["Printful", printful] });

export type GiftModel = {
  id: string;
  /** What a buyer notices about it, never the maker's own code. */
  name: string;
  drawing: GiftDrawingId;
  made: Made;
  colours?: readonly GiftColour[];
  sizes?: readonly string[];
};
export type GiftKind = {
  /** Also the address of its page. Never rename an existing one. */
  id: string;
  name: string;
  many: string;
  /** Where the picture can go. The first one is chosen to begin with. */
  places?: readonly string[];
  models: readonly [GiftModel, ...GiftModel[]];
};

const ADULT = ["S", "M", "L", "XL", "XXL"];
const KIDS = ["3–4", "5–6", "7–8", "9–11"];

export const GIFTS: readonly [GiftKind, ...GiftKind[]] = [
  {
    id: "mug", name: "Mug", many: "Mugs", places: ["One side", "Both sides", "All around"],
    models: [
      { id: "inside", name: "Colour inside", drawing: "mug-inside", colours: ["Blue", "Red", "Green", "Yellow", "Black"], sizes: ["11 oz"], made: shared("Inner Colored Mug with Colored Handle", "White Ceramic Mug with Color Inside") },
      { id: "classic", name: "Classic", drawing: "mug", colours: ["White", "Black"], sizes: ["11 oz", "15 oz"], made: everywhere("Printful", "Glossy Mug") },
      { id: "heart", name: "Heart handle", drawing: "heart-mug", sizes: ["11 oz"], made: { Europe: ["merchOne", "Heart Mug"], UK: ["merchOne", "Heart Mug"] } },
      { id: "enamel", name: "Enamel", drawing: "enamel", sizes: ["10 oz"], made: shared("Enamel Mug", "Enamel Mug") },
    ],
  },
  {
    id: "glass", name: "Glass", many: "Glasses", places: ["One side", "Both sides"],
    models: [
      { id: "whiskey", name: "Whiskey", drawing: "whiskey", made: everywhere("Printful") },
      { id: "can", name: "Can", drawing: "can", made: everywhere("Printful", "Can-Shaped Glass") },
      { id: "pint", name: "Pint", drawing: "pint", made: everywhere("Printful", "Shaker Pint Glass") },
      { id: "wine", name: "Wine", drawing: "wine", made: everywhere("Printful", "Stemless Wine Glass") },
    ],
  },
  {
    id: "tshirt", name: "T-shirt", many: "T-shirts", places: ["Front", "Back"],
    models: [
      { id: "classic", name: "Classic", drawing: "tee", colours: ["White", "Black", "Grey", "Navy", "Pink"], sizes: ADULT, made: everywhere("Printful", "Bella + Canvas 3001") },
      { id: "womens", name: "Women’s", drawing: "fitted", colours: ["White", "Black", "Navy", "Pink"], sizes: ADULT, made: everywhere("Printful") },
      { id: "heavy", name: "Heavyweight", drawing: "boxy", colours: ["Ivory", "Black", "Denim", "Moss", "Pink"], sizes: ADULT, made: everywhere("Printful", "Comfort Colors 1717") },
      { id: "kids", name: "Kids", drawing: "tee", colours: ["White", "Black", "Navy", "Pink", "Yellow"], sizes: KIDS, made: everywhere("Printful") },
    ],
  },
  {
    id: "hoodie", name: "Hoodie", many: "Hoodies", places: ["Front", "Back"],
    models: [
      { id: "classic", name: "Classic", drawing: "hoodie", colours: ["Grey", "Black", "White", "Navy"], sizes: ADULT, made: everywhere("Printful", "Gildan 18500") },
      { id: "organic", name: "Organic", drawing: "hoodie", colours: ["Ivory", "Black", "Moss"], sizes: ADULT, made: everywhere("Printful", "Stanley/Stella Cruiser") },
      { id: "kids", name: "Kids", drawing: "hoodie", colours: ["Grey", "Black", "Pink"], sizes: KIDS, made: everywhere("Printful") },
    ],
  },
  {
    id: "pillow", name: "Pillow", many: "Pillows", places: ["One side", "Both sides"],
    models: [{ id: "pillow", name: "Pillow", drawing: "pillow", sizes: ["30 × 30 cm", "40 × 40 cm"], made: { Europe: ["merchOne", "Premium Pillow"], UK: ["Prodigi"], US: ["Printful"] } }],
  },
  {
    id: "blanket", name: "Blanket", many: "Blankets",
    models: [
      { id: "fleece", name: "Fleece", drawing: "blanket", sizes: ["100 × 70 cm", "150 × 100 cm"], made: { Europe: ["merchOne", "Standard Blanket"], UK: ["merchOne", "Standard Blanket"], US: ["merchOne", "Standard Blanket"] } },
      { id: "plush", name: "Extra soft", drawing: "blanket", sizes: ["100 × 70 cm", "150 × 100 cm"], made: { Europe: ["merchOne", "Premium Blanket"], UK: ["merchOne", "Premium Blanket"], US: ["merchOne", "Premium Blanket"] } },
    ],
  },
  {
    id: "bowl", name: "Pet bowl", many: "Pet bowls", places: ["One side", "Both sides"],
    models: [{ id: "steel", name: "Steel", drawing: "bowl", made: shared("Dog Bowl", "Pet Bowl") }],
  },
  {
    id: "treat-jar", name: "Treat jar", many: "Treat jars", places: ["One side", "Both sides"],
    models: [{ id: "bamboo", name: "Bamboo lid", drawing: "jar", made: { Europe: ["merchOne", "Treat Jar"], UK: ["merchOne", "Treat Jar"] } }],
  },
];

/** One finished gift, as it is kept in the cart. */
export type GiftChoice = {
  kind: string;
  model: string;
  colour: GiftColour | "";
  size: string;
  place: string;
  /** Written under the picture. */
  name: string;
  /** "pencil", or the id of a portrait theme (lib/portraits.ts). */
  style: string;
  crop?: Crop;
};
export type GiftLook = Pick<GiftChoice, "model" | "colour" | "size">;

export const MAX_NAME = 24;
export const PENCIL = "pencil";

export const getGift = (kind: string) => GIFTS.find(({ id }) => id === kind);
export const getModel = (kind: GiftKind, model: string) => kind.models.find(({ id }) => id === model) ?? kind.models[0];

/** What is made for a country. Without one, everything. */
const modelsFor = (kind: GiftKind, country: Country | null) => country ? kind.models.filter(({ made }) => made[zoneOf(country)]) : [...kind.models];
export const giftsFor = (country: Country | null) => GIFTS.flatMap((kind) => {
  const [first, ...rest] = modelsFor(kind, country);
  return first ? [{ ...kind, models: [first, ...rest] } satisfies GiftKind] : [];
});

/** The same colour and size on another model where it has them, otherwise its first colour and a middle size. */
export function lookOn(model: GiftModel, wanted?: Partial<GiftLook>): GiftLook {
  const { colours = [], sizes = [] } = model;
  return {
    model: model.id,
    colour: colours.find((colour) => colour === wanted?.colour) ?? colours[0] ?? "",
    size: sizes.find((size) => size === wanted?.size) ?? sizes[sizes.length > 2 ? 1 : 0] ?? "",
  };
}

/** Stored data may come from an older app version. */
export function validGift(gift: GiftChoice | undefined): gift is GiftChoice {
  if (!gift) return false;
  const kind = getGift(gift.kind);
  const model = kind?.models.find(({ id }) => id === gift.model);
  if (!kind || !model) return false;
  const has = (list: readonly string[] | undefined, value: string) => (list ? list.includes(value) : value === "");
  const { crop } = gift;
  return has(model.colours, gift.colour) && has(model.sizes, gift.size) && has(kind.places, gift.place) &&
    typeof gift.name === "string" && gift.name.length <= MAX_NAME && typeof gift.style === "string" &&
    (!crop || (validTone(crop) && [crop.x, crop.y].every((v) => v >= 0 && v <= 1) && crop.zoom >= 1 && crop.zoom <= 3));
}

/** The choices as the buyer reads them in the cart: "Mug, colour inside, blue, 11 oz". */
export function giftText({ kind: id, model: modelId, colour, size, place }: GiftChoice) {
  const kind = getGift(id)!;
  const model = getModel(kind, modelId);
  return [kind.name, kind.models.length > 1 && model.name.toLowerCase(), colour.toLowerCase(), size, place !== kind.places?.[0] && place.toLowerCase()].filter(Boolean).join(", ");
}
