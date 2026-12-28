"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { buyBar } from "@/components/buyBar";
import { itemsFor } from "@/lib/catalogue";
import { addPortrait } from "@/lib/portraitCart";
import { thumbnail } from "@/lib/portraitPictures";
import type { PortraitTheme } from "@/lib/portraits";
import { useCountry } from "@/lib/useCountry";
import { type ChoiceProps, BackToWall, FrameChoice, FRAMES, Options } from "./choices";
import Mockup from "./Mockup";
import { Room } from "./Wall";

import { PRODUCTS, PRINT_SIZES, CLOTHES_COLOURS, CLOTHES_SIZES } from "@/lib/portraitOptions";

const named = <T extends string>(id: T) => ({ id, name: id });

/** The choice for a single picture: what to put it on, seen on the wall at its true size. A size and a frame are already chosen. */
export default function ChooseProduct({ theme, picture, price, options, change }: ChoiceProps & { theme: PortraitTheme; picture: string; price: string }) {
  const router = useRouter();
  const country = useCountry();
  const { product, printSize, frame, clothesSize, colour } = options;
  const [adding, setAdding] = useState(false);

  const sent = new Set(itemsFor("portrait", country).map((item) => item.id));
  const products = PRODUCTS.filter(({ item }) => sent.has(item)).map((p) => ({ id: p.id, name: p.name, note: price, wide: p.id === "print" }));
  const clothes = product === "tshirt" || product === "hoodie";
  const [width, height] = printSize.split(" × ").map(Number);
  const framed = `${width} × ${height} cm, ${FRAMES[frame].name.toLowerCase()}`;
  const name = PRODUCTS.find(({ id }) => id === product)!.name;

  async function add() {
    setAdding(true);
    const options = product === "print" ? framed : clothes ? `${colour.toLowerCase()}, size ${clothesSize}` : "";
    addPortrait({ themeId: theme.id, name: theme.name, detail: [name, options].filter(Boolean).join(", "), scenes: [], pictures: [await thumbnail(picture)] });
    router.push("/cart");
  }

  return (
    <div className="relative mx-auto max-w-[1032px] px-4 pb-[110px] md:pb-10">
      <BackToWall />
      <div className="md:grid md:grid-cols-[54%_1fr] md:gap-10">
        {/* The picture keeps its place and size, whatever is chosen. */}
        <div className="max-md:-mx-4 md:sticky md:top-[92px] md:self-start">
          {product === "print"
            ? <Room pictures={[{ src: picture }]} width={width} height={height} frame={frame} zoom={1.3} x={0.115} y={0.25} hang="39%" eager
                label={`Your portrait on the wall, ${framed}`} sizes="(max-width: 767px) 130vw, 720px" className="aspect-[1.25] md:aspect-square md:rounded-[24px]" />
            : <div role="img" aria-label={`Your portrait: ${name}`} className="relative aspect-[1.25] bg-[#efe3cd] md:aspect-square md:rounded-[24px]">
                <div className="absolute inset-0 flex items-center justify-center"><Mockup kind={product} src={picture} dark={clothes && colour === "Black"} /></div>
              </div>}
        </div>
        <div>
          <h1 className="font-display text-[clamp(14px,4.5vw,18px)]/[1.2] max-md:pointer-events-none max-md:absolute max-md:inset-x-0 max-md:top-0 max-md:grid max-md:h-11 max-md:place-items-center md:mt-1 md:text-[30px]/[1.2]"><span>Make it <span className="text-toy-red">yours</span></span></h1>
          <Options title="Put it on" options={products} value={product} onChange={(product) => change({ product })} columns="grid-cols-4" />
          {product === "print" && <Options title="Size in cm" options={PRINT_SIZES.map(named)} value={printSize} onChange={(printSize) => change({ printSize })} columns="grid-cols-3" />}
          {product === "print" && <FrameChoice className="mt-4" colours={["black", "white", "oak"]} value={frame} onChange={(frame) => change({ frame })} />}
          {clothes && <Options title="Size" options={CLOTHES_SIZES.map(named)} value={clothesSize} onChange={(clothesSize) => change({ clothesSize })} columns="grid-cols-5" />}
          {clothes && <Options title="Colour" options={CLOTHES_COLOURS.map(named)} value={colour} onChange={(colour) => change({ colour })} columns="grid-cols-2" />}
          <div className={`${buyBar} md:mt-7`}>
            <button type="button" disabled={adding} onClick={add} className="photo-button disabled:opacity-60">Add to cart · {price}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
