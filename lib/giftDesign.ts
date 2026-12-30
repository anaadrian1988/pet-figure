import type { Print } from "./giftPrints";
import { SHAPES, type ShapeId } from "./giftShapes";
import { validTone, type Tone } from "./portraitEffects";

/**
 * What the visitor made in the editor: a list of parts on one or both sides of the gift, from back to front.
 * Places and sizes are in hundredths of the print's height, from the middle, so a design also fits another size or model.
 */
export type Design = { front: Side; reverse?: Side };
export type Side = {
  layout: LayoutId;
  /** "blend": the colours at the picture's edges run on. Without one, the gift itself shows. */
  back?: string;
  layers: readonly Layer[];
};

type Place = { id: number; x: number; y: number; w: number; /** Turned, in degrees. */ r: number };
/** Edges that fade into the gift. A light picture on dark fabric can't do that. */
export const FADES = { soft: "Soft edges", fade: "Fade out" } as const;
export type Cut = ShapeId | keyof typeof FADES;
export type PictureLayer = Place & {
  kind: "picture";
  /** Which of the gift's pictures. 0 is the one it was made with. */
  picture: number;
  /** A drawing on a clear background. It turns white on dark fabric and glass. */
  drawn?: boolean;
  flip?: boolean;
  shape?: Cut;
  /** What shows in the shape: its middle (0 to 1) and how far in. */
  inside?: { x: number; y: number; zoom: number };
  /** Behind a drawing, in the shape. */
  fill?: string;
  outline?: string;
  tone?: Tone;
};
export type TextLayer = Place & {
  kind: "text"; text: string; font: FontId; colour: string; outline?: string; arch?: boolean;
  /** This is the name from the page, so a change there changes it here. */
  name?: boolean;
};
export type StickerLayer = Place & { kind: "sticker"; sticker: ShapeId; colour: string; outline?: string };
/** Drawn by hand: each line is x, y, x, y… in thousandths of the width. `high` is the height, in the same steps. */
export type InkLayer = Place & { kind: "ink"; lines: readonly (readonly number[])[]; high: number; colour: string; thick: number };
export type Layer = PictureLayer | TextLayer | StickerLayer | InkLayer;

export const FONTS = { hand: "Handwriting", toy: "Toy", classic: "Classic", clean: "Clean" } as const;
export type FontId = keyof typeof FONTS;

export const MAX_TEXT = 40;
export const MAX_LAYERS = 24;
/** Pictures added to the one the gift was made with. They are kept in the browser, which has room for only a few. */
export const MAX_ADDED = 4;

/** How the parts are arranged. `each`: the same design in several places. `tiled`: the picture repeats like wrapping paper. */
type Layout = { name: string; /** In the cart, where the name alone says too little. */ says?: string; each?: "both" | "around" | "two" | "four"; tiled?: true };
export const LAYOUTS = {
  one: { name: "One side" }, both: { name: "Both sides", each: "both" }, middle: { name: "Front" }, around: { name: "All around", each: "around" },
  centre: { name: "Centre" }, chest: { name: "Left chest" }, two: { name: "Two", says: "two pictures", each: "two" }, four: { name: "Four", says: "four pictures", each: "four" },
  full: { name: "Full", says: "full print" }, pattern: { name: "Pattern", tiled: true },
} as const satisfies Record<string, Layout>;
export type LayoutId = keyof typeof LAYOUTS;
export const layoutOf = (id: LayoutId): Layout => LAYOUTS[id];

export function layoutsFor({ round, bare }: Print, handle: boolean): readonly LayoutId[] {
  if (round) return handle ? ["one", "both", "middle", "around", "full", "pattern"] : ["one", "both", "around", "full", "pattern"];
  return bare ? ["centre", "chest", "full", "two", "four", "pattern"] : ["centre", "full", "two", "four", "pattern"];
}

export const widthOf = ({ wide, high }: Print) => (wide / high) * 100;
/** From the front of a round gift to its side: a quarter of the way round. */
export const quarterOf = ({ round, high }: Print) => (round ? (round.around / 4 / high) * 100 : 0);

export type Cell = { x: number; y: number; /** Left, top, right, bottom. A copy never runs into the next one. */ box?: readonly [number, number, number, number] };
/** Where the design goes, once or several times. */
export function cellsOf(print: Print, layout: LayoutId): readonly Cell[] {
  const w = widthOf(print);
  const across = (count: number, step = w / count): Cell[] => Array.from({ length: count }, (_, i) => {
    const x = (i - (count - 1) / 2) * step;
    return { x, y: 0, box: [i ? x - step / 2 : -w / 2, -50, i === count - 1 ? w / 2 : x + step / 2, 50] };
  });
  switch (layoutOf(layout).each) {
    case "both": return across(2, quarterOf(print) * 2);
    case "around": return across(Math.min(9, Math.max(3, Math.round(w / 80))));
    case "two": return across(2);
    case "four": return [-1, 1].flatMap((down) => [-1, 1].map((side): Cell =>
      ({ x: (side * w) / 4, y: down * 25, box: [side < 0 ? -w / 2 : 0, down < 0 ? -50 : 0, side < 0 ? 0 : w / 2, down < 0 ? 0 : 50] })));
    default: return [{ x: 0, y: 0 }];
  }
}

/** The name on it, which the page has a field for too. */
export const nameOf = (design: Design) => sidesOf(design).flatMap(({ layers }) => layers).find((layer): layer is TextLayer => layer.kind === "text" && !!layer.name)?.text.trim() ?? "";
const sidesOf = ({ front, reverse }: Design) => (reverse ? [front, reverse] : [front]);
export const isEmpty = (side?: Side) => !side?.layers.length && !side?.back;
/** Stored data may come from an older app version, or was changed by hand. */
export function validDesign(design: Design | undefined, pictures: number): boolean {
  const number = (value: unknown, most = 2000) => typeof value === "number" && Math.abs(value) <= most;
  const colour = (value: unknown) => value === undefined || (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value));
  const layer = (part: Layer) => {
    if (![part.id, part.x, part.y, part.w, part.r].every((value) => number(value, 1e6)) || part.w <= 0) return false;
    switch (part.kind) {
      case "picture": return Number.isInteger(part.picture) && part.picture >= 0 && part.picture < pictures && colour(part.fill) && colour(part.outline) &&
        (part.shape === undefined || Object.hasOwn(SHAPES, part.shape) || Object.hasOwn(FADES, part.shape)) && (!part.tone || validTone(part.tone)) &&
        (!part.inside || (number(part.inside.x, 1) && number(part.inside.y, 1) && part.inside.zoom >= 1 && part.inside.zoom <= 5));
      case "text": return typeof part.text === "string" && part.text.length <= MAX_TEXT && Object.hasOwn(FONTS, part.font) && colour(part.colour) && colour(part.outline);
      case "sticker": return Object.hasOwn(SHAPES, part.sticker) && colour(part.colour) && colour(part.outline);
      case "ink": return Array.isArray(part.lines) && part.lines.every((line) => Array.isArray(line) && line.every((value) => number(value, 5000))) && number(part.high, 5000) && number(part.thick) && colour(part.colour);
      default: return false;
    }
  };
  return !!design?.front && sidesOf(design).every(({ layout, back, layers }) =>
    Object.hasOwn(LAYOUTS, layout) && (back === "blend" || colour(back)) && Array.isArray(layers) && layers.length <= MAX_LAYERS && layers.every(layer));
}
