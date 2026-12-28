"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { buyBar } from "@/components/buyBar";
import { itemsFor, type CatalogueId } from "@/lib/catalogue";
import { addPortrait } from "@/lib/portraitCart";
import { thumbnail } from "@/lib/portraitPictures";
import type { PortraitTheme } from "@/lib/portraits";
import { useCountry } from "@/lib/useCountry";
import { BackToWall, FrameChoice, FRAMES, Options } from "./choices";
import Mockup, { type MockupKind } from "./Mockup";
import { Room, type FrameColour } from "./Wall";

/** The buttons, in the order buyers see them. `item` says where each can be sent (lib/catalogue.ts). */
const PRODUCTS = [
  { id: "print", name: "Print", item: "portrait-print" },
  { id: "tile", name: "Wall tile", item: "portrait-tile" },
  { id: "pillow", name: "Pillow", item: "portrait-pillow" },
  { id: "mug", name: "Mug", item: "portrait-mug" },
  { id: "tshirt", name: "T-shirt", item: "portrait-apparel" },
  { id: "hoodie", name: "Hoodie", item: "portrait-apparel" },
  { id: "card", name: "Card", item: "portrait-card" },
  { id: "digital", name: "Digital", item: "portrait-digital" },
] as const satisfies readonly { id: "print" | "tile" | MockupKind; name: string; item: CatalogueId }[];
type ProductId = (typeof PRODUCTS)[number]["id"];

const PRINT_SIZES = [{ id: "30 × 40", name: "30 × 40" }, { id: "40 × 60", name: "40 × 60" }, { id: "60 × 80", name: "60 × 80" }] as const;
const CLOTHES_SIZES = ["S", "M", "L", "XL", "XXL"].map((id) => ({ id, name: id }));
const CLOTHES_COLOURS = [{ id: "White", name: "White" }, { id: "Black", name: "Black" }] as const;

/** The choice for a single picture: what to put it on, seen on the wall at its true size. A size and a frame are already chosen. */
export default function ChooseProduct({ theme, picture, price }: { theme: PortraitTheme; picture: string; price: string }) {
  const router = useRouter();
  const country = useCountry();
  const [product, setProduct] = useState<ProductId>("print");
  const [printSize, setPrintSize] = useState<(typeof PRINT_SIZES)[number]["id"]>("40 × 60");
  const [frame, setFrame] = useState<FrameColour>("black");
  const [clothesSize, setClothesSize] = useState("M");
  const [colour, setColour] = useState<"White" | "Black">("White");
  const [adding, setAdding] = useState(false);

  const sent = new Set(itemsFor("portrait", country).map((item) => item.id));
  const products = PRODUCTS.filter(({ item }) => sent.has(item)).map(({ id, name }) => ({ id, name, note: price }));
  const clothes = product === "tshirt" || product === "hoodie";
  // A tile only comes in black or white.
  const shownFrame = product === "tile" && frame === "oak" ? "black" : frame;
  const [width, height] = product === "tile" ? [20, 20] : printSize.split(" × ").map(Number);
  const framed = `${width} × ${height} cm, ${FRAMES[shownFrame].name.toLowerCase()} frame`;
  const name = PRODUCTS.find(({ id }) => id === product)!.name;

  async function add() {
    setAdding(true);
    const options = product === "print" || product === "tile" ? framed : clothes ? `${colour.toLowerCase()}, size ${clothesSize}` : "";
    addPortrait({ themeId: theme.id, name: theme.name, detail: [name, options].filter(Boolean).join(", "), scenes: [], pictures: [await thumbnail(picture)] });
    router.push("/cart");
  }

  return (
    <div className="relative mx-auto max-w-[1032px] px-4 pb-[110px] md:pb-10">
      <BackToWall />
      <div className="md:grid md:grid-cols-[54%_1fr] md:gap-10">
        {/* The picture keeps its place and size, whatever is chosen. */}
        <div className="max-md:-mx-4 md:sticky md:top-[92px] md:self-start">
          {product === "print" || product === "tile"
            ? <Room pictures={[{ src: picture }]} width={width} height={height} frame={shownFrame} zoom={1.3} x={0.115} y={0.25} hang="39%" eager
                label={`Your portrait on the wall, ${framed}`} sizes="(max-width: 767px) 130vw, 720px" className="aspect-[1.25] md:aspect-square md:rounded-[24px]" />
            : <div role="img" aria-label={`Your portrait: ${name}`} className="relative aspect-[1.25] bg-[#efe3cd] md:aspect-square md:rounded-[24px]">
                <div className="absolute inset-0 flex items-center justify-center"><Mockup kind={product} src={picture} dark={clothes && colour === "Black"} /></div>
              </div>}
        </div>
        <div>
          <h1 className="font-display text-[clamp(14px,4.5vw,18px)]/[1.2] max-md:pointer-events-none max-md:absolute max-md:inset-x-0 max-md:top-0 max-md:grid max-md:h-11 max-md:place-items-center md:mt-1 md:text-[30px]/[1.2]"><span>Make it <span className="text-toy-red">yours</span></span></h1>
          <Options title="Put it on" options={products} value={product} onChange={setProduct} columns="grid-cols-4" />
          {product === "print" && <Options title="Size in cm" options={PRINT_SIZES} value={printSize} onChange={setPrintSize} columns="grid-cols-3" />}
          {(product === "print" || product === "tile") && (
            <FrameChoice className="mt-4" colours={product === "print" ? ["black", "white", "oak"] : ["black", "white"]} value={shownFrame} onChange={setFrame} />
          )}
          {product === "tile" && <p className="mt-2 text-[14px] text-[#54504a]">20 × 20 cm. Sticks on, no nails needed.</p>}
          {clothes && <Options title="Size" options={CLOTHES_SIZES} value={clothesSize} onChange={setClothesSize} columns="grid-cols-5" />}
          {clothes && <Options title="Colour" options={CLOTHES_COLOURS} value={colour} onChange={setColour} columns="grid-cols-2" />}
          <div className={`${buyBar} md:mt-7`}>
            <button type="button" disabled={adding} onClick={add} className="photo-button disabled:opacity-60">Add to cart · {price}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
