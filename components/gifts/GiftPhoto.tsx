/* eslint-disable @next/next/no-img-element -- small files already, and the colour layer below uses the same one, so it is loaded once */
import { Caveat } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { GIFT_COLOURS, type GiftColour, type GiftPhotoId } from "@/lib/gifts";

/** The name under the picture, in handwriting. The accents of every country we deliver to are in it. */
const handwriting = Caveat({ weight: "700", subsets: ["latin", "latin-ext"], preload: false });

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
  /** The photo of the part that has the colour, where that isn't all of it. */
  coloured?: string;
  /** Glass takes white only. */
  white?: true;
};

/** White, empty products in public/gifts/products. A colour is laid over them. */
const PHOTOS: Record<GiftPhotoId, Photo> = {
  mug: { size: [796, 820], wide: 178, art: [12, 20, 51, 57], name: [37.5, 78, 10], front: [2, 73] },
  "mug-inside": { size: [820, 794], wide: 188, art: [8, 13, 53, 61], name: [34.5, 76, 10], front: [1.5, 68], coloured: "mug-inside-colour" },
  "mug-heart": { size: [820, 693], wide: 206, art: [5.5, 13, 49, 60], name: [30, 76, 9], front: [1, 59.5] },
  "mug-magic": { size: [611, 634], wide: 176, art: [37.5, 32, 49, 49], name: [62, 81, 9], front: [26.5, 98] },
  "mug-enamel": { size: [468, 443], wide: 186, art: [32, 28, 52, 51], name: [58, 80, 9.5], front: [20, 96] },
  "mug-porcelain": { size: [434, 449], wide: 170, art: [39, 21, 48, 55], name: [63, 78, 9.5], front: [28.5, 97.5] },
  "glass-pint": { size: [441, 760], wide: 126, art: [21, 31, 58, 36], name: [50, 68, 12], white: true },
  "tee-classic": { size: [386, 539], wide: 188, wall: true, art: [28, 31, 44, 33], name: [50, 65.5, 7.5], back: true, hanger: true },
  "tee-soft": { size: [466, 610], wide: 200, wall: true, art: [29.5, 29, 43, 34], name: [51, 64.5, 7.5], back: true, hanger: true },
  "tee-organic": { size: [491, 640], wide: 201, wall: true, art: [28.5, 30, 43, 34], name: [50, 65.5, 7.5], back: true, hanger: true },
  "tee-washed": { size: [485, 634], wide: 202, wall: true, art: [31, 28, 43, 34], name: [52.5, 63.5, 7.5], back: true },
  "hoodie-classic": { size: [542, 819], wide: 176, wall: true, art: [32, 32, 40, 28], name: [52, 60.5, 6.5], back: true },
  "hoodie-premium": { size: [630, 812], wide: 206, wall: true, art: [30, 30, 40, 32], name: [50, 63, 6.5], back: true, hanger: true },
  pillow: { size: [900, 887], wide: 204, art: [16, 12, 68, 66], name: [50, 78, 8.5] },
  "pillow-satin": { size: [900, 845], wide: 206, art: [17, 13, 66, 65], name: [50, 78.5, 8.5] },
  blanket: { size: [769, 1000], wide: 194, wall: true, art: [10, 11, 80, 64], name: [50, 77, 10] },
  "blanket-soft": { size: [771, 1000], wide: 194, wall: true, art: [10, 11, 80, 64], name: [50, 77, 10] },
  "blanket-soft-tile": { size: [300, 134], wide: 194, art: [0, 0, 1, 1], name: [50, 77, 10] },
  bowl: { size: [820, 470], wide: 246, art: [24, 55, 25, 38], name: [61, 65, 8.5], alone: 37.5 },
  jar: { size: [581, 615], wide: 170, art: [38, 22, 52, 54], name: [64, 78, 9.5] },
};

export const giftWidth = (photo: GiftPhotoId) => PHOTOS[photo].wide;
export const hangs = (photo: GiftPhotoId) => !!PHOTOS[photo].wall;
/** Width against height, of the photo and of the space for the picture. */
export const giftRatio = (photo: GiftPhotoId) => PHOTOS[photo].size[0] / PHOTOS[photo].size[1];
export const artRatio = (photo: GiftPhotoId) => giftRatio(photo) * PHOTOS[photo].art[2] / PHOTOS[photo].art[3];
const dark = (colour: GiftColour | "") => !!colour && "dark" in GIFT_COLOURS[colour];
export const printsWhite = (photo: GiftPhotoId, colour: GiftColour | "") => !!PHOTOS[photo].white || (!PHOTOS[photo].coloured && dark(colour));

const file = (name: string) => `/gifts/products/${name}.webp`;
const layer = "absolute inset-0 size-full";

/** Beer in the glass, so the white drawing on it shows. */
const Drink = () => (
  <span className={`${layer} bg-[linear-gradient(#fff3d8_0_21%,#f4dcae_26%,#a8601d_27.5%,#8a4714_60%,#74380e)] [clip-path:polygon(10.5%_20%,89.5%_20%,79%_83%,73%_85.5%,27%_85.5%,21%_83%)]`} />
);

/**
 * A photo of the gift, as wide as the space it gets, in its colour.
 * `children` is the picture on it. `around` repeats the picture, for one that goes all the way round.
 */
export default function GiftPhoto({ photo, colour = "", name = "", back = false, around = false, eager, children }: {
  photo: GiftPhotoId; colour?: GiftColour | ""; name?: string; back?: boolean; around?: boolean; eager?: boolean; children?: ReactNode;
}) {
  const { size: [width, height], wall, art: [left, high, across, down], name: [middle, top, letters], front = [0, 100], alone, coloured, hanger, ...has } = PHOTOS[photo];
  const white = printsWhite(photo, colour);
  const source = file(back && has.back ? `${photo}-back` : photo);
  const mask = `url(${coloured ? file(coloured) : source}) 0 0 / 100% 100%`;
  const image = (src: string, more?: string, style?: CSSProperties) => (
    <img src={src} alt="" width={width} height={height} loading={eager ? "eager" : "lazy"} className={`${layer} ${more ?? ""}`} style={style} />
  );
  return (
    <span className={`@container relative isolate block w-full ${wall && children ? "drop-shadow-[4px_8px_7px_#3a240c4d]" : ""}`} style={{ aspectRatio: width / height }}>
      {!wall && <span className="absolute inset-x-[-5%] bottom-[-3.5%] h-[11%] bg-[radial-gradient(closest-side,#2b1a0a94,#2b1a0a3d_55%,transparent)]" />}
      {hanger && image(file(`${photo}-hanger`))}
      {has.white && <Drink />}
      {image(source)}
      {colour && colour !== "White" && <>
        <span className={`${layer} mix-blend-multiply`} style={{ background: GIFT_COLOURS[colour].hex, mask, WebkitMask: mask }} />
        {/* Folds are darker than the cloth, which can't be seen on black. This makes the rest of a dark one a little lighter. */}
        {dark(colour) && !coloured && image(source, "opacity-[.08] mix-blend-screen contrast-[1.6]")}
      </>}
      <span className={`absolute inset-0 ${white || (colour && colour !== "White" && !coloured) ? "" : "mix-blend-multiply"}`}
        style={around ? { clipPath: `inset(0 ${100 - front[1]}% 0 ${front[0]}%)` } : undefined}>
        {(around ? [-1, 0, 1] : [0]).map((step) => (
          <span key={step} className="absolute" style={{ left: `${(name ? left : alone ?? left) + step * across * 0.8}%`, top: `${high}%`, width: `${across}%`, height: `${down}%` }}>{children}</span>
        ))}
      </span>
      {name && (
        <span className={`${handwriting.className} absolute w-[88%] -translate-x-1/2 text-center leading-[1.1] whitespace-nowrap`}
          style={{ left: `${middle}%`, top: `${top}%`, color: white ? "#fff" : "#2b2723", fontSize: `${letters * Math.min(1, 11 / name.length)}cqw` }}>
          {name}
        </span>
      )}
    </span>
  );
}
