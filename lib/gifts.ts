import { zoneOf, type Country, type Zone } from "./countries";
import { isEmpty, layoutOf, validDesign, type Design } from "./giftDesign";

/**
 * Gifts that start with the product (/gifts/mug): the visitor picks a gift and one of its models, then adds a photo.
 * Buyers see one list, with the same names, colours and sizes everywhere. Only `made` differs per region: who makes it.
 *
 * To add a model, add it here: its button, choices and price follow by themselves. Prices are in lib/prices.ts and the
 * product photos in components/gifts/GiftPhoto.tsx.
 * Models, colours and sizes are what merchOne and Printful list on their sites (read 2026-12-30). Check them again when
 * their accounts are connected.
 */

/** `dark`: a drawing on it is printed in white. */
export const GIFT_COLOURS = {
  White: { hex: "#ffffff" }, Ivory: { hex: "#f3ecd9" }, Sand: { hex: "#dccdb2" }, Grey: { hex: "#c3c1bd" },
  "Dark grey": { hex: "#4b4b4e", dark: true }, Black: { hex: "#232124", dark: true }, Navy: { hex: "#22304f", dark: true },
  Blue: { hex: "#2b5fb0", dark: true }, Denim: { hex: "#67809c", dark: true }, Green: { hex: "#24573f", dark: true },
  "Light green": { hex: "#86b84a" }, Sage: { hex: "#a9b8a0" }, Moss: { hex: "#5f6650", dark: true }, Brown: { hex: "#6d4b39", dark: true },
  Red: { hex: "#d0202c", dark: true }, Coral: { hex: "#f0705f" }, Orange: { hex: "#ee6a26" }, Yellow: { hex: "#f2b929" }, Pink: { hex: "#f1c4cd" },
} as const satisfies Record<string, { hex: string; dark?: true }>;
export type GiftColour = keyof typeof GIFT_COLOURS;

export type GiftPhotoId =
  | "mug" | "mug-inside" | "mug-heart" | "mug-magic" | "mug-enamel" | "mug-porcelain" | "glass-pint"
  | "tee-classic" | "tee-soft" | "tee-organic" | "tee-washed" | "hoodie-classic" | "hoodie-premium"
  | "pillow" | "pillow-satin" | "blanket" | "blanket-soft" | "blanket-soft-tile" | "bowl" | "jar";

export type Maker = "merchOne" | "Printful" | "Prodigi";
/** Who makes a model in each region, and what they call it. A model with no maker in a region isn't shown there. */
type Made = Partial<Record<Zone, readonly [maker: Maker, product?: string]>>;
const merchOne = (product: string): Made => ({ Europe: ["merchOne", product], UK: ["merchOne", product] });
/** merchOne has no address in Canada on its delivery list (asked for in docs/unboxd-plan.md), and makes mugs and pet things in Europe only. */
const printful = (product: string, ...zones: readonly Zone[]): Made => Object.fromEntries(zones.map((zone) => [zone, ["Printful", product]]));

export type GiftModel = {
  id: string;
  /** What a buyer notices about it, never the maker's own code. */
  name: string;
  photo: GiftPhotoId;
  /** On its button, where the usual photo doesn't tell it apart. */
  tile?: GiftPhotoId;
  made: Made;
  colours?: readonly GiftColour[];
  /** Colours a region doesn't make. They aren't shown there. */
  without?: Partial<Record<Zone, readonly GiftColour[]>>;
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

/** Every colour is made in these. Some also come larger, but not everywhere. */
const CLOTHES = ["S", "M", "L", "XL", "XXL"];
const BLANKETS = ["100 × 70 cm", "150 × 100 cm", "200 × 150 cm"];

export const GIFTS: readonly [GiftKind, ...GiftKind[]] = [
  {
    id: "mug", name: "Mug", many: "Mugs", places: ["One side", "Both sides", "All around"],
    models: [
      {
        id: "inside", name: "Colour inside", photo: "mug-inside", sizes: ["11 oz"],
        colours: ["Blue", "Red", "Yellow", "Orange", "Pink", "Light green", "Black"], without: { Canada: ["Orange", "Pink", "Light green"] },
        made: { ...merchOne("Inner Colored Mug with Colored Handle"), ...printful("White Ceramic Mug with Color Inside", "US", "Canada") },
      },
      { id: "classic", name: "Classic", photo: "mug", sizes: ["11 oz"], made: { ...merchOne("Classic Mug"), ...printful("White Glossy Mug", "US", "Canada") } },
      { id: "heart", name: "Heart handle", photo: "mug-heart", sizes: ["11 oz"], made: merchOne("Heart Mug") },
      { id: "magic", name: "Magic", photo: "mug-magic", sizes: ["11 oz"], made: merchOne("Magic Mug") },
      { id: "enamel", name: "Enamel", photo: "mug-enamel", made: { ...merchOne("Enamel Mug"), ...printful("Enamel Mug", "US", "Canada") } },
      { id: "porcelain", name: "Porcelain", photo: "mug-porcelain", sizes: ["8 oz"], made: merchOne("Premium Mug") },
    ],
  },
  {
    // merchOne makes no glasses. This is the only one Printful makes in both Europe and the US, and it also goes to Canada.
    id: "glass", name: "Glass", many: "Glasses", places: ["One side", "Both sides"],
    models: [{ id: "pint", name: "Pint", photo: "glass-pint", sizes: ["16 oz"], made: printful("Shaker Pint Glass", "Europe", "UK", "US", "Canada") }],
  },
  {
    id: "tshirt", name: "T-shirt", many: "T-shirts", places: ["Front", "Back"],
    models: [
      {
        id: "classic", name: "Classic", photo: "tee-classic", sizes: CLOTHES,
        colours: ["White", "Black", "Grey", "Navy", "Dark grey", "Red", "Blue", "Green", "Pink", "Sand"],
        without: { Canada: ["Dark grey", "Red", "Blue", "Green", "Pink", "Sand"] },
        made: { ...merchOne("Gildan 5000"), US: ["merchOne", "Gildan 5000"], ...printful("Gildan 5000", "Canada") },
      },
      {
        id: "soft", name: "Soft", photo: "tee-soft", sizes: CLOTHES,
        colours: ["White", "Black", "Dark grey", "Navy", "Red", "Green", "Coral"], without: { Canada: ["Coral"] },
        made: { ...merchOne("Bella + Canvas 3001"), US: ["merchOne", "Bella + Canvas 3001"], ...printful("Bella + Canvas 3001", "Canada") },
      },
      {
        id: "organic", name: "Organic", photo: "tee-organic", sizes: CLOTHES,
        colours: ["White", "Black", "Grey", "Dark grey", "Navy", "Red", "Pink", "Sand", "Sage"], made: merchOne("Stanley/Stella Creator 2.0"),
      },
      {
        id: "washed", name: "Washed", photo: "tee-washed", sizes: CLOTHES,
        colours: ["White", "Ivory", "Black", "Dark grey", "Denim", "Sage", "Moss", "Pink"], made: { US: ["merchOne", "Comfort Colors 1717"] },
      },
    ],
  },
  {
    // Not here: the Stanley/Stella Cruiser. It costs €41 to make, which leaves nothing at our price.
    id: "hoodie", name: "Hoodie", many: "Hoodies", places: ["Front", "Back"],
    models: [
      {
        id: "classic", name: "Classic", photo: "hoodie-classic", sizes: CLOTHES,
        colours: ["Grey", "Black", "White", "Navy", "Dark grey", "Red", "Blue", "Pink", "Green", "Sand"],
        without: { US: ["Pink", "Green", "Sand"], Canada: ["Green", "Sand"] },
        made: { ...merchOne("Gildan SF500"), US: ["merchOne", "Gildan 18500"], ...printful("Gildan 18500", "Canada") },
      },
      {
        id: "premium", name: "Premium", photo: "hoodie-premium", sizes: CLOTHES,
        colours: ["Grey", "Black", "White", "Navy", "Blue", "Green", "Pink", "Red", "Brown", "Sand"],
        without: { Europe: ["Sand"], UK: ["Sand"], US: ["Grey", "Red", "Brown"] },
        made: { ...merchOne("B&C WU33B"), US: ["merchOne", "Lane Seven 14001"] },
      },
    ],
  },
  {
    id: "pillow", name: "Pillow", many: "Pillows", places: ["One side", "Both sides"],
    models: [
      { id: "pillow", name: "Plush", photo: "pillow", sizes: ["30 × 30 cm", "40 × 40 cm", "60 × 60 cm"], made: { ...merchOne("Premium Pillow"), US: ["merchOne", "Premium Pillow"] } },
      { id: "satin", name: "Satin", photo: "pillow-satin", sizes: ["40 × 40 cm"], made: { ...merchOne("Standard Pillow"), US: ["merchOne", "Standard Pillow"] } },
    ],
  },
  {
    id: "blanket", name: "Blanket", many: "Blankets",
    models: [
      { id: "fleece", name: "Fleece", photo: "blanket", sizes: BLANKETS, made: { ...merchOne("Standard Blanket"), US: ["merchOne", "Standard Blanket"] } },
      { id: "plush", name: "Extra soft", photo: "blanket-soft", tile: "blanket-soft-tile", sizes: BLANKETS, made: { ...merchOne("Premium Blanket"), US: ["merchOne", "Premium Blanket"] } },
    ],
  },
  {
    id: "bowl", name: "Pet bowl", many: "Pet bowls", places: ["One side", "Both sides"],
    models: [{ id: "steel", name: "Steel", photo: "bowl", made: { ...merchOne("Dog Bowl"), ...printful("Pet Bowl", "US") } }],
  },
  {
    id: "treat-jar", name: "Treat jar", many: "Treat jars", places: ["One side", "Both sides"],
    models: [{ id: "bamboo", name: "Bamboo lid", photo: "jar", made: merchOne("Treat Jar") }],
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
  /** What was made in the editor. Without one, the picture and the name are where they are on the product's photo. */
  design?: Design;
};
export type GiftLook = Pick<GiftChoice, "model" | "colour" | "size">;

export const MAX_NAME = 24;
export const PENCIL = "pencil";

export const getGift = (kind: string) => GIFTS.find(({ id }) => id === kind);
export const getModel = (kind: GiftKind, model: string) => kind.models.find(({ id }) => id === model) ?? kind.models[0];

/** What is made for a country, in the colours made there. Without a country, everything. */
function modelsFor(kind: GiftKind, country: Country | null): GiftModel[] {
  if (!country) return [...kind.models];
  const zone = zoneOf(country);
  return kind.models.filter(({ made }) => made[zone])
    .map((model) => ({ ...model, colours: model.colours?.filter((colour) => !model.without?.[zone]?.includes(colour)) }));
}
/** Who makes this one for a region. Nothing when it isn't made there. */
export function makerOf({ kind: id, model: modelId, colour }: Pick<GiftChoice, "kind" | "model" | "colour">, zone: Zone) {
  const kind = getGift(id);
  const model = kind && getModel(kind, modelId);
  return colour && model?.without?.[zone]?.includes(colour) ? undefined : model?.made[zone]?.[0];
}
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

/** Stored data may come from an older app version. `pictures`: how many are kept with it. */
export function validGift(gift: GiftChoice | undefined, pictures: number): gift is GiftChoice {
  if (!gift) return false;
  const kind = getGift(gift.kind);
  const model = kind?.models.find(({ id }) => id === gift.model);
  if (!kind || !model) return false;
  const has = (list: readonly string[] | undefined, value: string) => (list ? list.includes(value) : value === "");
  return has(model.colours, gift.colour) && has(model.sizes, gift.size) && has(kind.places, gift.place) &&
    typeof gift.name === "string" && gift.name.length <= MAX_NAME && typeof gift.style === "string" &&
    (gift.design === undefined || validDesign(gift.design, pictures));
}

/** Where the picture is, when that isn't the usual place: "both sides". */
function placeText({ kind: id, place, design }: GiftChoice) {
  const usual = getGift(id)!.places?.[0];
  const { front, reverse } = design ?? {};
  if (!isEmpty(reverse)) return isEmpty(front) ? "back" : "front and back";
  if (!front || front.layout === "centre") return place !== usual && place.toLowerCase();
  const { name, says = name } = layoutOf(front.layout);
  return front.layout !== "one" && says.toLowerCase();
}

/** The choices as the buyer reads them in the cart: "Mug, colour inside, blue, 11 oz". */
export function giftText(gift: GiftChoice) {
  const { kind: id, model: modelId, colour, size } = gift;
  const kind = getGift(id)!;
  const model = getModel(kind, modelId);
  return [kind.name, kind.models.length > 1 && model.name.toLowerCase(), colour.toLowerCase(), size, placeText(gift)].filter(Boolean).join(", ");
}
