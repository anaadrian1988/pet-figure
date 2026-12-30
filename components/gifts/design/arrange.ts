import { cellsOf, layoutOf, isEmpty, nameOf, quarterOf, widthOf, type Design, type LayoutId, type Layer, type PictureLayer, type Side, type TextLayer } from "@/lib/giftDesign";
import { printOf, type Print } from "@/lib/giftPrints";
import { getGift, getModel, PENCIL, type GiftChoice, type GiftPhotoId } from "@/lib/gifts";
import { printsWhite, sideOf, startOf } from "../GiftPhoto";
import { isClear, isDark, sizeOf, textWidth, type Pictures } from "./draw";

/** What a design is made for. */
export type Setting = { photo: GiftPhotoId; print: Print; pictures: Pictures; style: string };

export const nextId = (layers: readonly Layer[]) => Math.max(0, ...layers.map(({ id }) => id)) + 1;
export const mainPicture = (side: Side) => side.layers.find((layer): layer is PictureLayer => layer.kind === "picture");

export function newPicture({ style }: Setting, picture = 0): Omit<PictureLayer, "id"> {
  return { kind: "picture", picture, x: 0, y: 0, w: 60, r: 0, ...(style === PENCIL && picture === 0 && { drawn: true }) };
}

/** The middle of a layout, and how large things are on it. */
function frame(layout: LayoutId, { photo, print }: Pick<Setting, "photo" | "print">) {
  const w = widthOf(print);
  if (layout === "chest") return { x: w * 0.27, y: -33, scale: 0.4 };
  const usual = print.round ? quarterOf(print) * 2 : w;
  const [{ box }] = cellsOf(print, layout);
  return { x: layout === "one" ? sideOf(photo) * quarterOf(print) : 0, y: 0, scale: box ? Math.min(1, ((box[2] - box[0]) / usual) * 1.25) : 1 };
}

/** How wide something can be there before it is cut off. */
export function roomAt(x: number, layout: LayoutId, print: Print) {
  const [{ x: middle, box }] = cellsOf(print, layout);
  const [left, right] = box ? [box[0] - middle, box[2] - middle] : [-widthOf(print) / 2, widthOf(print) / 2];
  const trim = (print.trim[0] / print.high) * 100 + 1;
  return Math.max(12, 2 * Math.min(x - left, right - x) - trim * 2);
}

/** Puts the picture and the name where they belong in a layout. Everything else goes along with them. */
export function arrange(side: Side, layout: LayoutId, setting: Setting): Side {
  const { photo, print, pictures } = setting;
  const name = side.layers.find((layer): layer is TextLayer => layer.kind === "text" && !!layer.name && !!layer.text);
  const start = startOf(photo, print, !!name);
  const old: PictureLayer = mainPicture(side) ?? { ...newPicture(setting), id: nextId(side.layers) };
  const { w: wide, h: high } = sizeOf({ ...old, w: 100 }, pictures);
  const ratio = wide / high;
  const w = widthOf(print);
  const inside = (width: number, height: number) => Math.min(width, height * ratio);
  const cells = cellsOf(print, layout);
  const cell = { w: cells[0].box ? cells[0].box[2] - cells[0].box[0] : w, h: cells[0].box ? cells[0].box[3] - cells[0].box[1] : 100 };
  const cutOut = isClear(pictures[old.picture]) || !!old.shape;
  // One side is the one with the handle on the same side as in the photo.
  const middle = layout === "one" || (layout === "full" && !!print.round && cutOut) ? sideOf(photo) * quarterOf(print) : 0;

  let place = { x: start.x + middle, y: start.y, w: inside(start.w, start.h) };
  let words = name && { x: start.name.x + middle, y: start.name.y, high: start.name.high };
  switch (layout) {
    case "around": place = { x: 0, y: start.y, w: inside(Math.min(start.w, cell.w * 0.92), start.h) }; break;
    case "two": case "four": place = { x: 0, y: words ? -cell.h * 0.08 : 0, w: inside(cell.w * 0.86, cell.h * (words ? 0.72 : 0.86)) };
      words &&= { x: 0, y: cell.h * 0.38, high: cell.h * 0.13 }; break;
    case "full": place = { x: middle, y: 0, w: cutOut ? inside(w * 1.04, 104) : Math.max(w, 100 * ratio) };
      words &&= { x: middle, y: 36, high: Math.min(16, start.name.high * 1.3) }; break;
    case "chest": place = { x: w * 0.27, y: -36, w: inside(24, 24) }; words &&= { x: w * 0.27, y: -19, high: 6 }; break;
    case "pattern": place = { x: 0, y: 0, w: inside(w / 4.6, 34) }; words &&= { x: 0, y: 34, high: Math.min(18, start.name.high * 1.3) }; break;
  }
  const picture = { ...old, ...place, r: 0 };
  const [was, now] = [frame(side.layout, setting), frame(layout, setting)];
  const size = now.scale / was.scale;
  const layers = side.layers.map((layer): Layer => {
    if (layer.id === old.id) return picture;
    if (layer === name && words) return { ...layer, x: words.x, y: words.y, r: 0, w: Math.min(textWidth(name, words.high * Math.min(1, 11 / name.text.length)), cell.w * 0.94) };
    return { ...layer, x: now.x + (layer.x - was.x) * size, y: now.y + (layer.y - was.y) * size, w: layer.w * size };
  });
  if (!layers.includes(picture)) layers.unshift(picture);
  // A repeating picture goes behind everything else.
  if (layoutOf(layout).tiled) layers.sort((a, b) => Number(b.id === old.id) - Number(a.id === old.id));
  return { ...side, layout, layers };
}

/** Where new words go: under the picture, or above it when there are words already. */
export function lineFor({ layers }: Side, { photo, print }: Pick<Setting, "photo" | "print">) {
  const { y, high } = startOf(photo, print, true).name;
  const free = (at: number) => !layers.some((layer) => layer.kind === "text" && Math.abs(layer.y - at) < (sizeOf(layer, []).h + high) * 0.4);
  return [y, high * 0.7 - 50, 0].find(free) ?? y;
}

/** A name on it, in the same handwriting as on the photo. */
export function withNameLayer(side: Side, text: string, setting: Pick<Setting, "photo" | "print">, colour: string): Side {
  const { name } = startOf(setting.photo, setting.print, true);
  const words = { text, font: "hand", arch: false } as const;
  const at = side.layout === "one" ? sideOf(setting.photo) * quarterOf(setting.print) : 0;
  return { ...side, layers: [...side.layers, {
    kind: "text", id: nextId(side.layers), ...words, arch: undefined, colour, name: true, r: 0, x: name.x + at, y: lineFor(side, setting),
    w: Math.min(textWidth(words, name.high * Math.min(1, 11 / Math.max(1, text.length))), widthOf(setting.print) * 0.94),
  }] };
}

/** Letters stay as high as they were, but the words never get wider than their room. */
export function retext(layer: TextLayer, change: Partial<Pick<TextLayer, "text" | "font" | "arch">>, layout: LayoutId, print: Print): Partial<TextLayer> {
  const next = { ...layer, ...change };
  return { ...change, w: Math.min((layer.w * textWidth(next, 100)) / textWidth(layer, 100), roomAt(layer.x, layout, print)) };
}

/** The layout that is the same as a place on the page. */
export function layoutFor(place: string, print: Print): LayoutId {
  if (!print.round) return "centre";
  return place === "Both sides" ? "both" : place === "All around" ? "around" : "one";
}

/** What the page shows, as a design to start from. */
export function startDesign(gift: GiftChoice, setting: Setting, ink: string) {
  const empty: Side = { layout: "centre", layers: [] };
  let front = gift.name ? withNameLayer(empty, gift.name, setting, ink) : empty;
  front = arrange(front, layoutFor(gift.place, setting.print), setting);
  if (!setting.print.reverse) return { front };
  if (gift.place === "Back") return { front: empty, reverse: front };
  return gift.place === "Both sides" ? { front, reverse: front } : { front };
}

/** The usual colour of words: white on dark fabric and glass. */
export const inkOn = (photo: GiftPhotoId, colour: GiftChoice["colour"]) => (printsWhite(photo, colour) ? "#ffffff" : "#2b2723");

/** A design on the gift as it is now: another model has its handle on another side, a dark one gets white words, and the name or the picture's style may have changed. */
export function fitted({ design, model }: { design: Design; model: string }, gift: Omit<GiftChoice, "design">): Design {
  const now = printOf(gift);
  const before = printOf({ ...gift, model });
  const photoOf = (id: string) => getModel(getGift(gift.kind)!, id).photo;
  const [photo, old] = [photoOf(gift.model), photoOf(model)];
  const ink = inkOn(photo, gift.colour);
  const usual = [inkOn("mug", ""), inkOn("glass-pint", "")];
  const same = (side: Side): Side => {
    const middle = (of: GiftPhotoId, print: Print) => sideOf(of) * quarterOf(print);
    const [from, to] = [middle(old, before), middle(photo, now)];
    return { ...side, layers: side.layers.map((layer): Layer => {
      // Only what was made for that side of the mug goes along.
      const beside = from && Math.abs(layer.x - from) < Math.abs(from) * 0.75 && !layoutOf(side.layout).each && !layoutOf(side.layout).tiled;
      const moved = beside ? { ...layer, x: layer.x - from + to } : layer;
      if (moved.kind === "picture") return moved.picture ? moved : { ...moved, drawn: gift.style === PENCIL || undefined };
      return now.bare && (moved.kind === "text" || moved.kind === "ink") && usual.includes(moved.colour) ? { ...moved, colour: ink } : moved;
    }) };
  };
  const named = !!nameOf(design);
  const says = (side: Side, main: boolean): Side => {
    const { layers } = same(side);
    if (!gift.name) return { ...side, layers: layers.filter((layer) => layer.kind !== "text" || !layer.name) };
    const done = layers.map((layer): Layer => (layer.kind === "text" && layer.name && layer.text !== gift.name ? { ...layer, ...retext(layer, { text: gift.name }, side.layout, now) } : layer));
    return named || !main ? { ...side, layers: done } : withNameLayer({ ...side, layers: done }, gift.name, { photo, print: now }, side.back !== "blend" && isDark(side, []) ? "#ffffff" : ink);
  };
  const { front, reverse } = design;
  return { front: says(front, !isEmpty(front)), ...(reverse && now.reverse && { reverse: says(reverse, isEmpty(front)) }) };
}

/** A place that was chosen on the page, for a gift with a design. */
export function placed(design: Design, place: string, setting: Setting): Design {
  const { front, reverse } = design;
  if (setting.print.round) return { front: arrange(front, layoutFor(place, setting.print), setting) };
  if (!setting.print.reverse) return design;
  const made = isEmpty(front) && reverse ? reverse : front;
  switch (place) {
    case "One side": return { front: made };
    case "Both sides": return { front: made, reverse: made };
    // With something on both, the page only shows the other side.
    default: return !isEmpty(front) && !isEmpty(reverse) ? design : place === "Back" ? { front: { layout: "centre", layers: [] }, reverse: made } : { front: made };
  }
}

const ROUND_PLACES: Partial<Record<LayoutId, string>> = { one: "One side", middle: "One side", both: "Both sides", around: "All around", full: "All around", pattern: "All around" };
/** The other way round: which of the page's places a design has. Nothing when it is none of them. */
export function placeOf({ front, reverse }: Design, place: string, { round, reverse: both }: Print, places: readonly string[]) {
  if (!round && !both) return place;
  const found = round ? ROUND_PLACES[front.layout]
    : places.includes("Back") ? (isEmpty(front) && !isEmpty(reverse) ? "Back" : isEmpty(reverse) ? "Front" : place)
    : isEmpty(reverse) ? "One side" : "Both sides";
  return places.find((option) => option === found);
}
