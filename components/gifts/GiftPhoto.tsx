/* eslint-disable @next/next/no-img-element -- small files already, and the colour layer below uses the same one, so it is loaded once */
import type { CSSProperties, ReactNode } from "react";
import { GIFT_COLOURS, type GiftColour, type GiftPhotoId } from "@/lib/gifts";
import { widthOf } from "@/lib/giftDesign";
import type { Print } from "@/lib/giftPrints";
import { handwriting } from "./fonts";

type Photo = {
  /** Its width and height in pixels. */
  size: readonly [number, number];
  /** Its width in the scene, where 390 is as wide as a phone. */
  wide: number;
  /** Hangs on the wall. Everything else stands on the table. */
  wall?: true;
  /** Where the picture goes: left, top, width, height, in %. */
  art: readonly [number, number, number, number];
  /** Where the name goes: its middle, its top and its letters, in % of the width, the height and the width. */
  name: readonly [number, number, number];
  /** The name goes beside the picture. Without a name, the picture starts here instead, in the middle. */
  alone?: number;
  /** The front of a mug, from left to right in %: what shows of a picture that goes all the way round. */
  front?: readonly [number, number];
  /** Has a photo of its back, and of its hanger. */
  back?: true;
  hanger?: true;
  /** How much lower everything is on the back, in % of the height, so it stays below a hood. */
  lower?: number;
  /** The photo of the part that has the colour, where that isn't all of it. */
  coloured?: string;
  /** Glass takes white only. */
  white?: true;
  /** Where the maker's print goes, in %: its left, its top and its width. The whole photo for one that is printed to the edge. */
  print?: readonly [left: number, top: number, width: number];
  /** A round gift, in %: the left and right of its body, and the lowest points of its two edges. `sag`: how much higher those are at the sides. `narrow`: how wide the bottom is against the top. `side`: 1 with the handle on the right, -1 on the left. */
  round?: { left: number; right: number; top: number; bottom: number; sag: readonly [number, number]; narrow?: number; side: -1 | 0 | 1 };
};

/** White, empty products in public/gifts/products. A colour is laid over them. */
const PHOTOS: Record<GiftPhotoId, Photo> = {
  mug: { size: [796, 820], wide: 178, art: [12, 20, 51, 57], name: [37.5, 78, 10], front: [2, 73],
    round: { left: 1, right: 74, top: 14, bottom: 99.5, sag: [6, 7], side: 1 } },
  "mug-inside": { size: [820, 794], wide: 188, art: [8, 13, 53, 61], name: [34.5, 76, 10], front: [1.5, 68], coloured: "mug-inside-colour",
    round: { left: 0.7, right: 69.4, top: 5.5, bottom: 99.5, sag: [3, 5], side: 1 } },
  "mug-heart": { size: [820, 693], wide: 206, art: [5.5, 13, 49, 60], name: [30, 76, 9], front: [1, 59.5],
    round: { left: 0, right: 60.4, top: 5, bottom: 99.5, sag: [2, 5], side: 1 } },
  "mug-magic": { size: [611, 634], wide: 176, art: [37.5, 32, 49, 49], name: [62, 81, 9], front: [26.5, 98],
    round: { left: 25, right: 98.6, top: 13.8, bottom: 99.5, sag: [6, 7], side: -1 } },
  "mug-enamel": { size: [468, 443], wide: 186, art: [32, 28, 52, 51], name: [58, 80, 9.5], front: [20, 96],
    round: { left: 19.4, right: 97, top: 19.6, bottom: 99.5, sag: [6.5, 9], side: -1 } },
  "mug-porcelain": { size: [434, 449], wide: 170, art: [39, 21, 48, 55], name: [63, 78, 9.5], front: [28.5, 97.5],
    round: { left: 27.6, right: 98.8, top: 13.4, bottom: 99.5, sag: [6.5, 8], side: -1 } },
  "glass-pint": { size: [441, 760], wide: 126, art: [21, 31, 58, 36], name: [50, 68, 12], white: true,
    round: { left: 4, right: 96.5, top: 8, bottom: 97, sag: [3.5, 3], narrow: 0.67, side: 0 } },
  "tee-classic": { size: [386, 539], wide: 188, wall: true, art: [28, 31, 44, 33], name: [50, 65.5, 7.5], back: true, hanger: true,
    print: [28.6, 29, 42.8] },
  "tee-soft": { size: [466, 610], wide: 200, wall: true, art: [29.5, 29, 43, 34], name: [51, 64.5, 7.5], back: true, hanger: true,
    print: [30.4, 27.5, 41.4] },
  "tee-organic": { size: [491, 640], wide: 201, wall: true, art: [28.5, 30, 43, 34], name: [50, 65.5, 7.5], back: true, hanger: true,
    print: [29.6, 28, 40.8] },
  "tee-washed": { size: [485, 634], wide: 202, wall: true, art: [31, 28, 43, 34], name: [52.5, 63.5, 7.5], back: true,
    print: [32, 25.5, 41] },
  "hoodie-classic": { size: [701, 900], wide: 192, wall: true, art: [33.7, 24.9, 25, 19.5], name: [46.2, 43.4, 6], back: true, lower: 8,
    print: [26, 25, 40.5] },
  "hoodie-premium": { size: [630, 812], wide: 206, wall: true, art: [36.8, 33.4, 26.4, 20.5], name: [50, 53, 6], back: true, hanger: true,
    print: [29, 33.5, 42] },
  pillow: { size: [900, 887], wide: 204, art: [16, 12, 68, 66], name: [50, 78, 8.5],
    print: [0, 0, 100] },
  "pillow-satin": { size: [900, 845], wide: 206, art: [17, 13, 66, 65], name: [50, 78.5, 8.5],
    print: [6, 7, 88] },
  blanket: { size: [769, 1000], wide: 194, wall: true, art: [10, 11, 80, 64], name: [50, 77, 10],
    print: [0, 0, 100] },
  "blanket-soft": { size: [771, 1000], wide: 194, wall: true, art: [10, 11, 80, 64], name: [50, 77, 10],
    print: [0, 0, 100] },
  "blanket-soft-tile": { size: [300, 134], wide: 194, art: [0, 0, 1, 1], name: [50, 77, 10] },
  bowl: { size: [820, 470], wide: 246, art: [27.5, 64.5, 17, 28], name: [58.5, 70.5, 8.5], alone: 41.5,
    round: { left: 0.6, right: 99.4, top: 54, bottom: 99.5, sag: [20, 23], side: 0 } },
  jar: { size: [581, 615], wide: 170, art: [38, 22, 52, 54], name: [64, 78, 9.5],
    round: { left: 28.2, right: 99.4, top: 10, bottom: 99.5, sag: [4.5, 9], side: 0 } },
};

export const giftWidth = (photo: GiftPhotoId) => PHOTOS[photo].wide;
export const hangs = (photo: GiftPhotoId) => !!PHOTOS[photo].wall;
/** Width against height of the photo. */
export const giftRatio = (photo: GiftPhotoId) => PHOTOS[photo].size[0] / PHOTOS[photo].size[1];
export const sideOf = (photo: GiftPhotoId) => PHOTOS[photo].round?.side ?? 0;

/**
 * Where a picture and a name go before anything is moved, in the units of a design (lib/giftDesign.ts): the same place as on
 * the photo. So the editor opens with what the visitor just saw.
 */
export function startOf(photo: GiftPhotoId, print: Print, named: boolean) {
  const { size: [width, height], art, name: [, nameTop, letters], round, print: area = [0, 0, 100], alone } = PHOTOS[photo];
  const [left, top, across, down] = [named ? art[0] : alone ?? art[0], art[1], art[2], art[3]];
  const [x, y] = [left + across / 2, top + down / 2];
  const unit = 100 / print.high;
  if (round && print.round) {
    const { around, tall, up } = print.round;
    const mm = { x: around / Math.PI / (round.right - round.left), y: tall / (round.bottom - round.top) };
    const down100 = (at: number) => (up + print.high / 2 - (round.bottom - at) * mm.y) * unit;
    const beside = alone !== undefined && named;
    return { x: beside ? (x - 50) * mm.x * unit : 0, y: down100(y), w: across * mm.x * unit, h: down * mm.y * unit,
      name: { x: beside ? (PHOTOS[photo].name[0] - 50) * mm.x * unit : 0, y: down100(nameTop) + letters * mm.x * unit * 0.55, high: letters * mm.x * unit } };
  }
  const w = widthOf(print);
  const high = coversAll(photo) ? 100 : (area[2] * width * 100) / w / height;
  const place = (value: number, from: number, whole: number, size: number) => ((value - from) / whole - 0.5) * size;
  const size = (letters / area[2]) * w;
  const start = { x: place(x, area[0], area[2], w), y: place(y, area[1], high, 100), w: (across / area[2]) * w, h: (down / high) * 100 };
  const words = place(nameTop, area[1], high, 100) + size * 0.55;
  // On clothes a name would end up below what can be printed, so then everything is a little smaller.
  const upper = start.y - start.h / 2;
  const fit = named ? Math.min(1, (48 - upper) / (words + size * 0.55 - upper)) : 1;
  return { ...start, y: upper + (start.y - upper) * fit, w: start.w * fit, h: start.h * fit, name: { x: 0, y: upper + (words - upper) * fit, high: size * fit } };
}
const coversAll = (photo: GiftPhotoId) => PHOTOS[photo].print?.[2] === 100;
/** The photo's own shape, or that of the chosen size for a gift that is printed to the edge. */
export const photoRatio = (photo: GiftPhotoId, print: Print) => (coversAll(photo) ? print.wide / print.high : giftRatio(photo));
/** The place of the print on the photo, in %. */
export function printArea(photo: GiftPhotoId, print: Print, back = false) {
  const { print: [left, top, width] = [0, 0, 100], lower = 0 } = PHOTOS[photo];
  return { left, top: top + (back ? lower : 0), width, height: coversAll(photo) ? 100 : width * giftRatio(photo) * (print.high / print.wide) };
}
export const roundOf = (photo: GiftPhotoId) => PHOTOS[photo].round;

const dark = (colour: GiftColour | "") => !!colour && "dark" in GIFT_COLOURS[colour];
export const printsWhite = (photo: GiftPhotoId, colour: GiftColour | "") => !!PHOTOS[photo].white || (!PHOTOS[photo].coloured && dark(colour));

const file = (name: string) => `/gifts/products/${name}.webp`;
/** The files that show the front of a gift. */
export const filesOf = (photo: GiftPhotoId) => [photo, PHOTOS[photo].coloured, PHOTOS[photo].hanger && `${photo}-hanger`].filter((name) => !!name).map((name) => file(name as string));
const layer = "absolute inset-0 size-full";

/** Beer in the glass, so the white drawing on it shows. */
const Drink = () => (
  <span className={`${layer} bg-[linear-gradient(#fff3d8_0_21%,#f4dcae_26%,#a8601d_27.5%,#8a4714_60%,#74380e)] [clip-path:polygon(10.5%_20%,89.5%_20%,79%_83%,73%_85.5%,27%_85.5%,21%_83%)]`} />
);

/**
 * A photo of the gift, as wide as the space it gets, in its colour.
 * `children` is the picture on it. `around` repeats the picture, for one that goes all the way round.
 * `design` replaces both: what was made in the editor, drawn as large as the whole photo. `ratio` is the shape of the photo then.
 */
export default function GiftPhoto({ photo, colour = "", name = "", back = false, around = false, eager, design, ratio, children }: {
  photo: GiftPhotoId; colour?: GiftColour | ""; name?: string; back?: boolean; around?: boolean; eager?: boolean; design?: ReactNode; ratio?: number; children?: ReactNode;
}) {
  const { size: [width, height], wall, art: [left, high, across, down], name: [middle, top, letters], front = [0, 100], alone, coloured, hanger, ...has } = PHOTOS[photo];
  const white = printsWhite(photo, colour);
  const lower = back ? has.lower ?? 0 : 0;
  const source = file(back && has.back ? `${photo}-back` : photo);
  const cutTo = (name: string) => `url(${name}) 0 0 / 100% 100%`;
  const mask = cutTo(coloured ? file(coloured) : source);
  const plain = white || (colour && colour !== "White" && !coloured);
  const image = (src: string, more?: string, style?: CSSProperties) => (
    // The key: another gift is a new picture, or the last one shows in its shape until the file is there.
    <img key={src} src={src} alt="" width={width} height={height} loading={eager ? "eager" : "lazy"} className={`${layer} ${more ?? ""}`} style={style} />
  );
  return (
    <span className={`@container relative isolate block w-full ${wall && (children || design) ? "drop-shadow-[4px_8px_7px_#3a240c4d]" : ""}`} style={{ aspectRatio: ratio ?? width / height }}>
      {!wall && <span className="absolute inset-x-[-5%] bottom-[-3.5%] h-[11%] bg-[radial-gradient(closest-side,#2b1a0a94,#2b1a0a3d_55%,transparent)]" />}
      {hanger && image(file(`${photo}-hanger`))}
      {has.white && <Drink />}
      {image(source)}
      {colour && colour !== "White" && <>
        <span className={`${layer} mix-blend-multiply`} style={{ background: GIFT_COLOURS[colour].hex, mask, WebkitMask: mask }} />
        {/* Folds are darker than the cloth, which can't be seen on black. This makes the rest of a dark one a little lighter. */}
        {dark(colour) && !coloured && image(source, "opacity-[.08] mix-blend-screen contrast-[1.6]")}
      </>}
      {/* A photo of glass is see-through, so it can't cut the print. */}
      {design && <span className={`${layer} ${plain ? "" : "mix-blend-multiply"}`} style={has.white ? undefined : { mask: cutTo(source), WebkitMask: cutTo(source) }}>{design}</span>}
      {!design && <span className={`absolute inset-0 ${plain ? "" : "mix-blend-multiply"}`}
        style={around ? { clipPath: `inset(0 ${100 - front[1]}% 0 ${front[0]}%)` } : undefined}>
        {(around ? [-1, 0, 1] : [0]).map((step) => (
          <span key={step} className="absolute" style={{ left: `${(name ? left : alone ?? left) + step * across * 0.8}%`, top: `${high + lower}%`, width: `${across}%`, height: `${down}%` }}>{children}</span>
        ))}
      </span>}
      {name && !design && (
        <span className={`${handwriting.className} absolute w-[88%] -translate-x-1/2 text-center leading-[1.1] whitespace-nowrap`}
          style={{ left: `${middle}%`, top: `${top + lower}%`, color: white ? "#fff" : "#2b2723", fontSize: `${letters * Math.min(1, 11 / name.length)}cqw` }}>
          {name}
        </span>
      )}
    </span>
  );
}
