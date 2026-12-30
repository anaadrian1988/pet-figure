import { quarterOf, type LayoutId, type Layer, type PictureLayer, type Side, type TextLayer } from "@/lib/giftDesign";
import type { Idea } from "@/lib/giftIdeas";
import { CUTS } from "@/lib/giftShapes";
import { sideOf } from "../GiftPhoto";
import { arrange, newPicture, roomAt, type Setting } from "./arrange";
import { isClear, sizeOf, textWidth } from "./draw";

/** Makes a side of the gift from a recipe. `ink`: the usual colour of words. `layout`: how it was arranged so far. `white`: only white can be printed. */
export function makeIdea(idea: Idea, setting: Setting, { ink, layout: was, name, white, dark }: { ink: string; layout: LayoutId; name: string; white: boolean; dark: boolean }): Side {
  const { print, photo, pictures } = setting;
  const layout: LayoutId = idea.layout ?? (print.round ? (was === "one" || was === "middle" ? was : "both") : "centre");
  const back = print.bare ? undefined : idea.back;
  const clear = isClear(pictures[0]);
  // On dark fabric the strong colours are too dark for words.
  const words = white || dark ? "#ffffff" : idea.colour;
  const accent = white ? "#ffffff" : dark ? idea.back ?? "#ffd60a" : idea.colour;

  // What stays clear of the edges, in the units of a design.
  const unit = 100 / print.high;
  const [, up, low] = print.trim;
  const middle = layout === "one" ? sideOf(photo) * quarterOf(print) : 0;
  // All of it can be read from the front, so it stays off the sides of a round gift.
  const wide = Math.min(roomAt(middle, layout, print) - 5, print.round ? quarterOf(print) * 1.45 : 1e4);
  const [top, bottom] = [-50 + up * unit + 4, 50 - low * unit - 4];
  let id = 1;

  const text = (value: string | undefined, high: number, room: number, more: Partial<TextLayer>): TextLayer[] => {
    if (!value) return [];
    const look = { text: value, font: more.font ?? idea.font, arch: more.arch };
    const { w, h } = sizeOf({ kind: "text", id: 0, x: 0, y: 0, r: 0, w: 100, colour: ink, ...look }, pictures);
    // Never higher than its line, never wider than its room.
    const fit = Math.min(textWidth(look, high), room, look.arch ? ((high * 2.2) / h) * w : 1e4);
    return [{ kind: "text", id: ++id, x: 0, y: 0, r: 0, w: fit, colour: words, ...more, ...look, ...(value === name && { name: true }) }];
  };
  if (layout === "pattern") {
    const base: Side = { layout: "centre", layers: text(idea.text, 20, wide * 0.8, { outline: white || dark ? undefined : "#ffffff" }) };
    const side = arrange(base, "pattern", setting);
    return { ...side, back, layers: side.layers.map((layer) => (layer.kind === "text" ? { ...layer, x: middle, y: 0, w: base.layers[0].w } : layer)) };
  }

  const cut = idea.cut && (CUTS as readonly string[]).includes(idea.cut) ? idea.cut : undefined;
  const picture: PictureLayer = {
    ...newPicture(setting), id: 1, shape: cut,
    ...(cut && clear && !white && { fill: back ? "#ffffff" : idea.back ?? "#ffe98a" }),
    ...(idea.outline && cut && !white && { outline: back ? "#ffffff" : accent }),
  };
  const { w: a, h: b } = sizeOf({ ...picture, w: 100 }, pictures);
  const high = bottom - top;
  const layers: Layer[] = [];
  const put = (layer: Layer, x: number, y: number, r = 0) => layers.push({ ...layer, x: x + middle, y, r });
  const spark = (i: number, size: number, x: number, y: number, r: number) => {
    const sticker = idea.stickers[i];
    if (sticker) put({ kind: "sticker", id: ++id, sticker, colour: accent, x: 0, y: 0, r: 0, w: size }, x, y, r);
  };
  // On a bowl everything goes in a line, elsewhere the words are above and below the picture.
  if (wide > high * 2.1) {
    const w = Math.min(high * (a / b), wide * 0.4);
    const room = wide - w - high * 0.7;
    const left = -(w + Math.min(room, high * 2.6)) / 2;
    put({ ...picture, w }, left + w / 2, (top + bottom) / 2);
    const [main] = text(idea.text, high * (idea.second ? 0.42 : 0.5), Math.min(room, high * 2.6), { arch: undefined });
    const [second] = text(idea.second, high * 0.3, Math.min(room, high * 2.2), { font: "hand", colour: white || dark ? "#ffffff" : ink });
    const at = left + w + high * 0.16;
    if (main) put(main, at + main.w / 2, second ? top + high * 0.34 : (top + bottom) / 2);
    if (second) put(second, at + second.w / 2, top + high * 0.76);
    spark(0, high * 0.3, at + (main?.w ?? 0) + high * 0.28, top + high * 0.4, 12);
    return { layout, back, layers };
  }
  const arch = idea.arch && !!idea.text;
  const [main] = text(idea.text, high * (idea.second ? 0.15 : 0.17), wide * 0.94, { arch: arch || undefined });
  const [second] = text(idea.second, high * 0.15, wide * 0.8, { font: idea.font === "hand" ? "clean" : "hand", arch: undefined, colour: white || dark ? "#ffffff" : ink });
  const tall = (layer?: TextLayer) => (layer ? sizeOf(layer, pictures).h : 0);
  // With an arch the words go over the picture, and it reaches a little into them.
  const over = arch ? tall(main) * 0.62 : 0;
  const under = (arch ? 0 : tall(main)) + tall(second);
  // Room for the little pictures at its sides.
  const h = Math.min(high - over - under - (under ? 2 : 0), Math.min(wide * 0.86, wide - high * 0.25) * (b / a));
  const w = h * (a / b);
  const from = (top + bottom - (over + h + under)) / 2;
  const x = w / 2;
  // Bent words come down at both sides of the picture, so the little pictures stay below them.
  const down = arch ? 0.36 : 0;
  spark(2, high * 0.15, (arch ? 1 : -1) * (x + high * 0.02), from + over + h * (arch ? 0.9 : 0.8), -14);
  put({ ...picture, w }, 0, from + over + h / 2);
  spark(0, high * 0.19, x + high * 0.03, from + over + h * (0.2 + down), 14);
  spark(1, high * 0.16, -x - high * 0.03, from + over + h * (0.28 + down), -12);
  if (main) put(main, 0, arch ? from + tall(main) / 2 : from + over + h + tall(main) / 2);
  if (second) put(second, 0, from + over + h + (arch ? 0 : tall(main)) + tall(second) / 2 + 1);
  return { layout, back, layers };
}
