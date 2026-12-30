import { cellsOf, layoutOf, widthOf, type InkLayer, type Layer, type PictureLayer, type Side, type TextLayer } from "@/lib/giftDesign";
import type { Print } from "@/lib/giftPrints";
import { pathOf, SHAPES, type ShapeId } from "@/lib/giftShapes";
import { applyTone, neutral } from "@/lib/portraitEffects";
import { fontOf } from "../fonts";

/** The gift's pictures, loaded: the one it was made with, then the ones that were added. */
export type Pictures = readonly HTMLImageElement[];
export type Pen = CanvasRenderingContext2D;

export function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) });
  return [canvas, canvas.getContext("2d", { willReadFrequently: true })!] as const;
}

const isShape = (cut: PictureLayer["shape"]): cut is ShapeId => !!cut && cut in SHAPES;
const ratioOf = (image: HTMLImageElement) => image.naturalWidth / image.naturalHeight || 1;

/* ---------- How large a part is ---------- */

let ruler: Pen | undefined;
/** An arch is a part of a circle. This is how much of it, in radians. */
const BEND = 2.1;
/** Words at 100 units high, before they are made as wide as their part. */
function measure({ text, font, arch }: Pick<TextLayer, "text" | "font" | "arch">) {
  const pen = (ruler ??= canvasOf(1, 1)[1]);
  const [weight, family] = fontOf(font);
  pen.font = `${weight} 100px ${family}`;
  const words = font === "toy" ? text.toUpperCase() : text;
  const long = Math.max(20, pen.measureText(words || " ").width);
  if (!arch) return { words, long, w: long, h: 104, radius: 0 };
  const radius = long / BEND;
  return { words, long, w: 2 * (radius + 50) * Math.sin(BEND / 2), h: radius * (1 - Math.cos(BEND / 2)) + 112, radius };
}

/** Its width and height, in the units of the design. */
export function sizeOf(layer: Layer, pictures: Pictures): { w: number; h: number } {
  const { w } = layer;
  switch (layer.kind) {
    case "picture": {
      const [a, b] = isShape(layer.shape) ? SHAPES[layer.shape].size : [ratioOf(pictures[layer.picture]), 1];
      return { w, h: (w * b) / a };
    }
    case "text": {
      const box = measure(layer);
      return { w, h: (w * box.h) / box.w };
    }
    case "sticker": {
      const [a, b] = SHAPES[layer.sticker].size;
      return { w, h: (w * b) / a };
    }
    case "ink": return { w, h: (w * layer.high) / 1000 };
  }
}
/** How wide words are when their letters are `high`. */
export const textWidth = (layer: Pick<TextLayer, "text" | "font" | "arch">, high: number) => (measure(layer).w * high) / 100;

/* ---------- Pictures ---------- */

/** Each picture in the look it was given, made once and kept while the picture is in use. */
const kept = new WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>();
/** Its longest side in pixels, on the print and on a small button. */
const MOST = 1000;
const SMALL = 180;
/** An outline, as a part of the shorter side. */
const LINE = 0.045;

/** Is there anything behind it? A drawing has no background, a photo has. */
const clear = new WeakMap<HTMLImageElement, boolean>();
export function isClear(image: HTMLImageElement) {
  const known = clear.get(image);
  if (known !== undefined) return known;
  const [, pen] = canvasOf(24, 24);
  pen.drawImage(image, 0, 0, 24, 24);
  const { data } = pen.getImageData(0, 0, 24, 24);
  const found = [0, 23, 23 * 24, 575].some((corner) => data[corner * 4 + 3] < 128);
  clear.set(image, found);
  return found;
}

function look(image: HTMLImageElement, layer: PictureLayer, white: boolean, small: boolean) {
  const { shape, inside, fill, outline, tone } = layer;
  const key = JSON.stringify([shape, inside, fill, outline, tone, white, small]);
  const all = kept.get(image) ?? new Map<string, HTMLCanvasElement>();
  kept.set(image, all);
  const known = all.get(key);
  if (known) return known;

  const { naturalWidth: wide, naturalHeight: high } = image;
  const cut = isShape(shape) ? SHAPES[shape] : null;
  const ratio = cut ? cut.size[0] / cut.size[1] : wide / high;
  const { x, y, zoom } = { x: 0.5, y: 0.5, zoom: 1, ...(cut && inside) };
  const from = { w: Math.min(wide, high * ratio) / zoom, h: 0 };
  from.h = from.w / ratio;
  const w = small ? Math.min(SMALL, SMALL * ratio) : Math.min(MOST, MOST * ratio, Math.max(from.w, 480));
  const h = w / ratio;
  const [picture, pen] = canvasOf(w, h);
  pen.imageSmoothingQuality = "high";
  const middle = (at: number, size: number, part: number) => Math.min(size - part / 2, Math.max(part / 2, at * size)) - part / 2;
  pen.drawImage(image, middle(x, wide, from.w), middle(y, high, from.h), from.w, from.h, 0, 0, w, h);

  if (white || (tone && Object.entries(tone).some(([name, value]) => value !== neutral[name as keyof typeof neutral]))) {
    const pixels = pen.getImageData(0, 0, picture.width, picture.height);
    const { data } = pixels;
    if (tone) applyTone(data, tone);
    // White ink: the lighter a part of the drawing is, the whiter it prints (the same as Ink in GiftView.tsx).
    if (white) for (let i = 0; i < data.length; i += 4) {
      data[i + 3] *= Math.min(1, Math.max(0, (0.42 * data[i] + 0.75 * data[i + 1] + 0.14 * data[i + 2]) / 255 - 0.04));
      data[i] = data[i + 1] = data[i + 2] = 255;
    }
    pen.putImageData(pixels, 0, 0);
  }
  if (cut) {
    if (fill) {
      pen.globalCompositeOperation = "destination-over";
      pen.fillStyle = fill;
      pen.fillRect(0, 0, w, h);
    }
    pen.globalCompositeOperation = "destination-in";
    pen.setTransform(w / cut.size[0], 0, 0, h / cut.size[1], 0, 0);
    pen.fill(pathOf(shape as ShapeId)!);
    pen.setTransform(1, 0, 0, 1, 0, 0);
  } else if (shape) {
    pen.globalCompositeOperation = "destination-in";
    const fades = shape === "soft" ? [[0, 0, w, 0], [w, 0, 0, 0], [0, 0, 0, h], [0, h, 0, 0]] : [[0, h, 0, h * 0.45]];
    for (const [x0, y0, x1, y1] of fades) {
      const run = pen.createLinearGradient(x0, y0, x1, y1);
      // Eased, so no line shows where it starts.
      for (let i = 0; i <= 8; i++) run.addColorStop((i / 8) * (shape === "soft" ? 0.2 : 1), `rgba(0,0,0,${(1 - Math.cos((i / 8) * Math.PI)) / 2})`);
      pen.fillStyle = run;
      pen.fillRect(0, 0, w, h);
    }
  }
  pen.globalCompositeOperation = "source-over";

  let done = picture;
  if (outline && !(shape && !cut)) {
    // The silhouette in the outline's colour, a little in every direction, behind the picture. It is as large as before, so the picture gets a bit smaller.
    const line = Math.min(w, h) * LINE;
    const [flat, flatPen] = canvasOf(w, h);
    flatPen.drawImage(picture, 0, 0);
    flatPen.globalCompositeOperation = "source-in";
    flatPen.fillStyle = outline;
    flatPen.fillRect(0, 0, w, h);
    const [framed, frame] = canvasOf(w, h);
    const [sw, sh] = [w - line * 2, h - line * 2];
    for (let i = 0; i < 32; i++) frame.drawImage(flat, line + Math.cos((i / 16) * Math.PI) * line, line + Math.sin((i / 16) * Math.PI) * line, sw, sh);
    frame.drawImage(picture, line, line, sw, sh);
    done = framed;
  }
  // Moving a slider makes many. The last ones are enough.
  if (all.size > 60) all.delete(all.keys().next().value!);
  all.set(key, done);
  return done;
}

/* ---------- Drawing ---------- */

function drawText(pen: Pen, layer: TextLayer) {
  const { words, long, w, h, radius } = measure(layer);
  if (!words) return;
  const scale = layer.w / w;
  const [weight, family] = fontOf(layer.font);
  pen.scale(scale, scale);
  Object.assign(pen, { font: `${weight} 100px ${family}`, textBaseline: "middle", textAlign: "center", lineJoin: "round", lineWidth: 16, fillStyle: layer.colour, strokeStyle: layer.outline ?? "" });
  const put = (text: string, x: number, y: number) => {
    if (layer.outline) pen.strokeText(text, x, y);
    pen.fillText(text, x, y);
  };
  if (!radius) return put(words, 0, 5);
  // Every outline first, so none covers the letter before it.
  const letters = [...words];
  const top = -h / 2 + 56 + radius;
  for (const part of layer.outline ? ["line", "fill"] : ["fill"]) {
    let at = -long / 2;
    for (const letter of letters) {
      const wide = pen.measureText(letter).width;
      pen.save();
      pen.translate(0, top);
      pen.rotate((at + wide / 2) / radius);
      if (part === "line") pen.strokeText(letter, 0, -radius);
      else pen.fillText(letter, 0, -radius);
      pen.restore();
      at += wide;
    }
  }
}

/** `wide`: how many steps its lines are wide, 1000 unless it is still being drawn. */
export function drawInk(pen: Pen, { lines, high, colour, thick, w }: Pick<InkLayer, "lines" | "high" | "colour" | "thick" | "w">, wide = 1000) {
  pen.scale(w / 1000, w / 1000);
  pen.translate(-wide / 2, -high / 2);
  Object.assign(pen, { strokeStyle: colour, fillStyle: colour, lineWidth: thick, lineCap: "round", lineJoin: "round" });
  for (const line of lines) {
    pen.beginPath();
    if (line.length < 4) {
      pen.arc(line[0], line[1], thick / 2, 0, 7);
      pen.fill();
      continue;
    }
    pen.moveTo(line[0], line[1]);
    // Through the middle of every two points, which makes the line smooth.
    for (let i = 2; i < line.length - 2; i += 2) pen.quadraticCurveTo(line[i], line[i + 1], (line[i] + line[i + 2]) / 2, (line[i + 1] + line[i + 3]) / 2);
    pen.lineTo(line[line.length - 2], line[line.length - 1]);
    pen.stroke();
  }
}

/** One part, with its middle where the pen is. `white`: a drawing is printed in white ink, unless there is a colour behind it. */
export function drawLayer(pen: Pen, layer: Layer, pictures: Pictures, white: boolean, small = false) {
  pen.save();
  pen.rotate((layer.r * Math.PI) / 180);
  const { w, h } = sizeOf(layer, pictures);
  switch (layer.kind) {
    case "picture":
      if (layer.flip) pen.scale(-1, 1);
      pen.imageSmoothingQuality = "high";
      pen.drawImage(look(pictures[layer.picture], layer, white && !!layer.drawn && !(layer.fill && isShape(layer.shape)), small), -w / 2, -h / 2, w, h);
      break;
    case "text": drawText(pen, layer); break;
    case "ink": drawInk(pen, layer); break;
    case "sticker": {
      const [a] = SHAPES[layer.sticker].size;
      const lines = pathOf(layer.sticker, "lines");
      pen.translate(-w / 2, -h / 2);
      pen.scale(w / a, w / a);
      Object.assign(pen, { fillStyle: layer.colour, lineJoin: "round", lineCap: "round" });
      if (layer.outline) {
        Object.assign(pen, { strokeStyle: layer.outline, lineWidth: 12 });
        pen.stroke(pathOf(layer.sticker)!);
      }
      pen.fill(pathOf(layer.sticker)!);
      if (lines) {
        Object.assign(pen, { strokeStyle: layer.colour === "#ffffff" ? "#141414" : "#ffffff", lineWidth: 5 });
        pen.stroke(lines);
      }
    }
  }
  pen.restore();
}

/** The colours at the picture's own edges run on, from one copy to the next. */
function drawBlend(pen: Pen, side: Side, print: Print, pictures: Pictures) {
  const layer = side.layers.find((part): part is PictureLayer => part.kind === "picture" && !isClear(pictures[part.picture]));
  if (!layer) return;
  const w = widthOf(print);
  const image = pictures[layer.picture];
  const reach = (layer.w / 2) * 0.94;
  const stops = cellsOf(print, side.layout).flatMap(({ x, y }) => (y > 0 ? [] : [[x + layer.x - reach, layer.flip ? 1 : 0], [x + layer.x + reach, layer.flip ? 0 : 1]]));
  stops.sort((a, b) => a[0] - b[0]);
  const all = [[-w, stops[0][1]], ...stops, [w, stops[stops.length - 1][1]]];
  const [strip, stripPen] = canvasOf(2, 7);
  const edge = (column: number, right: number) =>
    stripPen.drawImage(image, right * image.naturalWidth * 0.88, 0, image.naturalWidth * 0.12, image.naturalHeight, column, 0, 1, 7);
  pen.imageSmoothingQuality = "high";
  // The same effect as the picture has.
  const toned = () => {
    if (!layer.tone) return;
    const pixels = stripPen.getImageData(0, 0, 2, 7);
    applyTone(pixels.data, layer.tone);
    stripPen.putImageData(pixels, 0, 0);
  };
  all.slice(1).forEach(([to, right], i) => {
    const [from, left] = all[i];
    if (to - from < 0.05) return;
    edge(0, left);
    edge(1, right);
    toned();
    pen.drawImage(strip, 0.5, 0.5, 1, 6, from, -50, to - from + 0.2, 100);
  });
}

/** Are light words needed on what is behind the design? */
export function isDark({ back, layers }: Side, pictures: Pictures): boolean {
  if (!back) return false;
  const [, pen] = canvasOf(3, 1);
  if (back === "blend") {
    const layer = layers.find((part): part is PictureLayer => part.kind === "picture" && !isClear(pictures[part.picture]));
    if (!layer) return false;
    pen.drawImage(pictures[layer.picture], 0, 0, 3, 1);
  } else {
    pen.fillStyle = back;
    pen.fillRect(0, 0, 3, 1);
  }
  // At its sides, where a blend begins.
  const { data } = pen.getImageData(0, 0, 3, 1);
  return [0, 8].reduce((sum, i) => sum + 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2], 0) / 2 < 120;
}

/** The whole print of one side, as large as the canvas. `white`: drawings are printed in white ink. */
export function drawSide(canvas: HTMLCanvasElement, side: Side, print: Print, pictures: Pictures, white: boolean, small = false) {
  const pen = canvas.getContext("2d")!;
  const w = widthOf(print);
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.setTransform(canvas.width / w, 0, 0, canvas.height / 100, canvas.width / 2, canvas.height / 2);
  if (side.back === "blend") drawBlend(pen, side, print, pictures);
  else if (side.back) {
    pen.fillStyle = side.back;
    pen.fillRect(-w / 2, -50, w, 100);
  }
  const { tiled } = layoutOf(side.layout);
  const main = tiled ? side.layers.find(({ kind }) => kind === "picture") : undefined;
  for (const { x, y, box } of cellsOf(print, side.layout)) {
    pen.save();
    if (box) {
      pen.beginPath();
      // A hair wider than its place, so no line shows between two copies.
      pen.rect(box[0] - 0.05, box[1] - 0.05, box[2] - box[0] + 0.1, box[3] - box[1] + 0.1);
      pen.clip();
    }
    for (const layer of side.layers) {
      const spots = layer === main ? tilesOf(layer, w, pictures) : [[layer.x, layer.y]];
      for (const [left, top] of spots) {
        pen.save();
        pen.translate(x + left, y + top);
        drawLayer(pen, layer, pictures, white, small);
        pen.restore();
      }
    }
    pen.restore();
  }
}

/** Every place of a repeating picture, each second row half a step along. */
export function tilesOf(layer: Layer, w: number, pictures: Pictures) {
  const size = sizeOf(layer, pictures);
  const [stepX, stepY] = [size.w * 1.18, size.h * 1.12];
  const start = (at: number, step: number) => ((at % step) + step) % step;
  const [left, top] = [start(layer.x, stepX), start(layer.y, stepY * 2)];
  const spots: number[][] = [];
  for (let row = -Math.ceil(50 / stepY) - 3; row * stepY + top < 50 + size.h; row++) {
    for (let column = -Math.ceil(w / 2 / stepX) - 2; column * stepX + left < w / 2 + size.w; column++) {
      spots.push([column * stepX + left + (row % 2 ? stepX / 2 : 0), row * stepY + top]);
    }
  }
  return spots;
}

/** The colours that stand out in a picture, the strongest first. */
export function coloursOf(image: HTMLImageElement): readonly string[] {
  const [, pen] = canvasOf(40, 40);
  pen.drawImage(image, 0, 0, 40, 40);
  const { data } = pen.getImageData(0, 0, 40, 40);
  const groups = new Map<string, { weight: number; count: number; sum: number[] }>();
  for (let i = 0; i < data.length; i += 4) {
    const colour = [data[i], data[i + 1], data[i + 2]];
    const most = Math.max(...colour);
    if (data[i + 3] < 200 || most < 34) continue;
    const key = colour.map((value) => value >> 5).join();
    const group = groups.get(key) ?? { weight: 0, count: 0, sum: [0, 0, 0] };
    groups.set(key, { weight: group.weight + 0.25 + ((most - Math.min(...colour)) / most) * 1.6, count: group.count + 1, sum: group.sum.map((value, c) => value + colour[c]) });
  }
  const found: number[][] = [];
  for (const { count, sum } of [...groups.values()].sort((a, b) => b.weight - a.weight)) {
    const colour = sum.map((value) => value / count);
    if (found.every((other) => Math.hypot(...other.map((value, c) => value - colour[c])) > 62)) found.push(colour);
    if (found.length === 3) break;
  }
  return found.map((colour) => `#${colour.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`);
}

/** The fonts of a design, before it is drawn. */
export const fontsReady = (sides: readonly (Side | undefined)[]) => Promise.all(sides.flatMap((side) => side?.layers ?? []).flatMap((layer) => {
  if (layer.kind !== "text") return [];
  const [weight, family] = fontOf(layer.font);
  return [document.fonts.load(`${weight} 40px ${family}`, layer.text || "A").catch(() => [])];
}));
