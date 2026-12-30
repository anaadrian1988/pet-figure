import type { CSSProperties, ReactNode } from "react";
import type { PortraitItem } from "@/lib/portraitCart";
import { TILE_SIZE, validOptions, type PortraitOptions } from "@/lib/portraitOptions";
import { BORDERS, railWidth, type Crop } from "@/lib/portraitPictures";
import GiftView from "@/components/gifts/GiftView";
import { Framed } from "./Wall";
import Mockup from "./Mockup";

export function dimensions(options: PortraitOptions, tile: boolean) {
  return (tile || options.product === "tile" ? TILE_SIZE : options.printSize).split(" × ").map(Number);
}

/** Ratio of the source image to the visible opening. Zoom starts at the smallest size that fills it. */
export function coverRatio(options: PortraitOptions, tile: boolean, border: Crop["border"]) {
  if (tile) return 1;
  const [w, h] = dimensions(options, tile);
  const edges = 2 * railWidth(w) + 2 * w * BORDERS[border ?? "None"];
  const ratios = { print: (w - edges) / (h - edges), tile: 1, pillow: 1, mug: 92 / 122, tshirt: 64 / 84, hoodie: 64 / 84, digital: 0.75, card: 0.75 };
  return 0.75 / ratios[options.product];
}

/** The same product, measured against the available space in the editor and close-up. */
export default function ProductView({ options, tile = false, src, children, thumbnail, index = 0, crop = options.edits[index]?.crop }: {
  crop?: Crop; thumbnail?: boolean; index?: number; options: PortraitOptions; tile?: boolean; src: string; children?: ReactNode;
}) {
  const gap = thumbnail ? 4 : 40;
  const { product, frame, colour } = options;
  const [width, height] = dimensions(options, tile);
  return (
    <div className="flex size-full items-center justify-center [container-type:size]">
      {tile || product === "print" || product === "tile" ? (
        <div style={{ "--cm": `min((100cqw - ${gap}px) / ${width}, (100cqh - ${gap}px) / ${height})` } as CSSProperties}>
          <Framed picture={{ src, crop }} width={width} height={height} frame={frame} sizes="640px" eager>{children}</Framed>
        </div>
      ) : <div className="flex h-[min(100cqh,100cqw)] w-full justify-center"><Mockup kind={product} src={src} dark={colour === "Black"} crop={crop}>{children}</Mockup></div>}
    </div>
  );
}

/** Older carts only have flat thumbnails. New previews retain the product and its finish. */
export function SavedProduct({ item, className = "rounded-lg bg-cream" }: { item: PortraitItem; className?: string }) {
  const { preview, pictures, gift } = item;
  if (gift) return <span className="grid size-full place-items-center rounded-[inherit] bg-[#e6d8c4] p-1"><GiftView gift={gift} src={preview!.sources[0]} fit /></span>;
  const options = preview?.options;
  const editable = preview && Array.isArray(preview.sources) && preview.sources.every((src) =>
    typeof src === "string" && src.startsWith("data:image/jpeg;")) && validOptions(options, preview.sources.length);
  return (
    <div className={`grid size-full overflow-hidden ${className} ${pictures.length > 1 ? "grid-cols-2 grid-rows-2" : ""}`}>
      {editable ? preview.sources.map((src, index) => options!.omitted.includes(index) ? null : (
        <ProductView key={index} index={index} thumbnail src={src} options={options!} tile={!!item.scenes.length} />
      )).filter(Boolean).slice(0, 4) : pictures.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- small copies kept in this browser
        <img key={i} src={src} alt="" className="size-full object-cover" />
      ))}
    </div>
  );
}
