"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { buyBar } from "@/components/buyBar";
import { itemsFor } from "@/lib/catalogue";
import { addPortrait } from "@/lib/portraitCart";
import { thumbnail } from "@/lib/portraitPictures";
import type { PortraitTheme } from "@/lib/portraits";
import { useCountry } from "@/lib/useCountry";
import { type ChoiceProps, PreviewNotice, BackToWall, FrameChoice, FRAMES, Options } from "./choices";
import EditPicture from "./EditPicture";
import Mockup from "./Mockup";
import { Contents, Room } from "./Wall";
import { CloseUp, PortraitDialog } from "./PortraitDialog";
import { PRODUCTS, PRINT_SIZES, CLOTHES_COLOURS, CLOTHES_SIZES } from "@/lib/portraitOptions";

const named = <T extends string>(id: T) => ({ id, name: id });

/** The choice for a single picture: what to put it on, seen on the wall at its true size. A size and a frame are already chosen. */
export default function ChooseProduct({ theme, picture: source, options, change, guess }: ChoiceProps & { theme: PortraitTheme; picture: string }) {
  const picture = options.edits[0]?.src ?? source;
  const router = useRouter();
  const location = use(guess);
  const country = useCountry(location);
  const { product, printSize, frame, clothesSize, colour } = options;
  const [adding, setAdding] = useState(false);

  const sent = new Set(itemsFor("portrait", country).map((item) => item.id));
  const products = PRODUCTS.filter(({ item }) => sent.has(item));
  const available = products.some((gift) => gift.id === product);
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
      <div className="md:grid md:grid-cols-[54%_1fr] md:items-center md:gap-10">
        {/* The picture keeps its place and size, whatever is chosen. */}
        <div className="relative max-md:-mx-4 max-md:h-[clamp(150px,100svh-449px,103vw)] md:sticky md:top-[92px] md:aspect-square md:self-start">
          {product === "print"
            ? <Room pictures={[{ src: picture }]} width={width} height={height} frame={frame} zoom={1.3} x={0.115} y={0.25} hang="39%" eager
                label={`Your portrait on the wall, ${framed}`} sizes="(max-width: 767px) 130vw, 720px" className="h-full md:rounded-[24px] max-md:[--unit:min(1cqw,1.48cqh)] max-md:[&>img]:top-[calc(39%-58cqw)]" />
            : <div role="img" aria-label={`Your portrait: ${name}`} className="relative h-full bg-[#efe3cd] md:aspect-square md:rounded-[24px]">
                <div className="absolute inset-0 flex items-center justify-center"><Mockup kind={product} src={picture} dark={clothes && colour === "Black"} /></div>
              </div>}
          <EditPicture src={source} index={0} options={options} change={change} />
          <CloseUp title={theme.name}>
            <div className="relative mx-auto aspect-[3/4] max-w-[52dvh] overflow-hidden rounded-xl">
              <Contents picture={{ src: picture }} sizes="640px" eager />
            </div>
          </CloseUp>
        </div>
        <div>
          <h1 className="font-display text-[clamp(14px,4.5vw,18px)]/[1.2] max-md:pointer-events-none max-md:absolute max-md:inset-x-0 max-md:top-0 max-md:grid max-md:h-11 max-md:place-items-center md:mt-1 md:text-[30px]/[1.2]"><span>Make it <span className="text-toy-red">yours</span></span></h1>
          <PortraitDialog title="Change gift" label={<><strong>{name}</strong><span className="text-sm font-bold underline underline-offset-4">Change gift</span></>}
            className="mt-3 flex min-h-12 w-full items-center justify-between rounded-[14px] bg-white px-4 shadow-[inset_0_0_0_1px_#14141426] hover:bg-cream-deep md:mt-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {products.map((gift) => (
                <button type="button" key={gift.id} aria-pressed={gift.id === product}
                  className="relative rounded-2xl bg-white p-2 text-center text-sm font-bold shadow-sm hover:bg-cream-deep aria-pressed:ring-2 aria-pressed:ring-ink"
                  onClick={(event) => {
                    change({ product: gift.id });
                    event.currentTarget.closest("dialog")?.close();
                  }}>
                  <span className="flex h-[clamp(74px,14dvh,140px)] justify-center py-2">
                    {gift.id === "print"
                      ? <span className="relative aspect-[3/4] border-4 border-ink"><Contents picture={{ src: picture }} sizes="120px" /></span>
                      : <Mockup kind={gift.id} src={picture} />}
                  </span>
                  {gift.name}
                  {gift.id === product && <Check size={18} className="absolute top-2 right-2" aria-hidden />}
                </button>
              ))}
            </div>
          </PortraitDialog>
          {product === "print" && <Options title="Size in cm" options={PRINT_SIZES.map(named)} value={printSize} onChange={(printSize) => change({ printSize })} columns="grid-cols-3" />}
          {product === "print" && <FrameChoice className="mt-2 md:mt-4" colours={["black", "white", "oak"]} value={frame} onChange={(frame) => change({ frame })} />}
          {clothes && <Options title="Size" options={CLOTHES_SIZES.map(named)} value={clothesSize} onChange={(clothesSize) => change({ clothesSize })} columns="grid-cols-5" />}
          {clothes && <Options title="Colour" options={CLOTHES_COLOURS.map(named)} value={colour} onChange={(colour) => change({ colour })} columns="grid-cols-2" />}
          <div className={`${buyBar} md:mt-7`}>
            <PreviewNotice guess={location} available={available} digital={product === "digital"} />
            <button type="button" disabled={!available || adding} onClick={add} className="photo-button disabled:opacity-60">{!available ? "Gift unavailable" : adding ? "Saving…" : "Save to cart"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
