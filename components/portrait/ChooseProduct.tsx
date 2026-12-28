"use client";

import { GIFT_PRICE_PLACEHOLDER } from "@/lib/money";
import { Check } from "lucide-react";
import { use } from "react";
import { buyBar } from "@/components/buyBar";
import { itemsFor } from "@/lib/catalogue";
import type { PortraitTheme } from "@/lib/portraits";
import { useCountry } from "@/lib/useCountry";
import { stepTitle } from "@/components/pageTitle";
import { type ChoiceProps, BackToWall, DeliveryLine, FrameChoice, Options, SaveGift, giftDetail } from "./choices";
import ProductView, { dimensions } from "./ProductView";
import EditPicture from "./EditPicture";
import { Room } from "./Wall";
import { CloseUp, PortraitDialog } from "./PortraitDialog";
import { PRODUCTS, PRINT_SIZES, TILE_SIZE, type PortraitOptions, CLOTHES_COLOURS, CLOTHES_SIZES } from "@/lib/portraitOptions";

const named = <T extends string>(id: T) => ({ id, name: id });
/** The same sizes in every country: only the maker behind them differs. */
const SIZES = [named(TILE_SIZE), ...PRINT_SIZES.map(named)];

/** The choice for a single picture: what to put it on, seen on the wall at its true size. A size and a frame are already chosen. */
export default function ChooseProduct({ theme, picture: source, options, change, guess, save, editing, adding, error }: ChoiceProps & { theme: PortraitTheme; picture: string }) {
  const crop = options.edits[0]?.crop;
  const location = use(guess);
  const country = useCountry(location);
  const { product, printSize, frame, clothesSize, colour } = options;

  const sent = new Set(itemsFor("portrait", country).map((item) => item.id));
  const products = PRODUCTS.filter(({ item }) => sent.has(item));
  const available = products.some((gift) => gift.id === product);
  const clothes = product === "tshirt" || product === "hoodie";
  const tile = product === "tile";
  const framed = tile || product === "print";
  const [width, height] = dimensions(options, false);
  // Tiles have no oak frame.
  const as = (product: PortraitOptions["product"]) => ({ product, frame: product === "tile" && frame === "oak" ? "black" as const : frame });
  const { name, item } = PRODUCTS.find(({ id }) => id === product)!;
  const detail = giftDetail(options);
  const cart = { available, editing, adding, error };

  return (
    <div className="relative mx-auto max-w-[1032px] px-4 pb-[110px] md:pb-10">
      <BackToWall editing={editing} />
      <div className="md:grid md:grid-cols-[54%_1fr] md:items-center md:gap-10">
        {/* The picture keeps its place and size, whatever is chosen. */}
        <div className="relative max-md:-mx-4 max-md:h-[clamp(120px,100svh-449px,103vw)] md:sticky md:top-[92px] md:aspect-square md:self-start">
          {framed
            ? <Room pictures={[{ src: source, crop }]} width={width} height={height} frame={frame} zoom={1.3} x={0.115} y={0.25} hang="39%" eager
                label={`Your portrait on the wall, ${detail}`} sizes="(max-width: 767px) 130vw, 720px" className="h-full md:rounded-[24px] max-md:[--unit:min(1cqw,1.48cqh)] max-md:[&>img]:top-[calc(39%-58cqw)]" />
            : <div role="img" aria-label={`Your portrait: ${name}`} className="relative h-full bg-[#efe3cd] md:aspect-square md:rounded-[24px]">
                <ProductView src={source} options={options} />
              </div>}
          <EditPicture src={source} index={0} cart={cart} save={save} options={options} change={change} />
          <CloseUp title={theme.name} showLabel>
            <div className="h-[min(68dvh,680px)] rounded-2xl bg-[#e6dfd3]">
              <ProductView src={source} options={options} />
            </div>
            <p className="mt-3 text-center text-sm font-bold">{detail}</p>
          </CloseUp>
        </div>
        <div>
          <h1 className={`md:mt-1 ${stepTitle}`}>Make it yours</h1>
          <PortraitDialog title="Change gift" label={<><strong>{name}</strong><span className="text-sm font-bold underline underline-offset-4">Change gift</span></>}
            className="mt-3 flex min-h-12 w-full items-center justify-between rounded-[14px] bg-white px-4 shadow-[inset_0_0_0_1px_#14141426] hover:bg-cream-deep md:mt-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {products.map((gift) => (
                <button type="button" key={gift.id} aria-pressed={gift.id === product}
                  className="relative rounded-2xl bg-white p-2 text-center text-sm font-bold shadow-sm hover:bg-cream-deep aria-pressed:ring-2 aria-pressed:ring-ink"
                  onClick={(event) => {
                    change(as(gift.id));
                    event.currentTarget.closest("dialog")?.close();
                  }}>
                  <div className="flex h-[clamp(74px,14dvh,140px)] justify-center py-2">
                    <ProductView src={source} options={{ ...options, ...as(gift.id) }} thumbnail />
                  </div>
                  {gift.name}
                  <span className="block text-xs font-medium text-ink/70">{gift.id === "print" && "From "}{GIFT_PRICE_PLACEHOLDER}</span>
                  {gift.id === product && <Check size={18} className="absolute top-2 right-2" aria-hidden />}
                </button>
              ))}
            </div>
          </PortraitDialog>
          {framed && <Options title="Size in cm" options={SIZES} value={tile ? TILE_SIZE : printSize} columns="grid-cols-4"
            onChange={(size) => change(size === TILE_SIZE ? as("tile") : { product: "print", printSize: size })} />}
          {framed && <FrameChoice className="mt-2 md:mt-4" colours={tile ? ["black", "white"] : ["black", "white", "oak"]} value={frame} onChange={(frame) => change({ frame })} />}
          {clothes && <Options title="Size" options={CLOTHES_SIZES.map(named)} value={clothesSize} onChange={(clothesSize) => change({ clothesSize })} columns="grid-cols-5" />}
          {clothes && <Options inline title="Colour" options={CLOTHES_COLOURS.map(named)} value={colour} onChange={(colour) => change({ colour })} columns="grid-cols-2" />}
          <div className={`${buyBar} md:mt-7`}>
            <DeliveryLine guess={location} country={country} item={item} available={available} />
            <SaveGift {...cart} onSave={() => save()} />
          </div>
        </div>
      </div>
    </div>
  );
}
