"use client";

import { use, useState, type CSSProperties, type ReactNode } from "react";
import { buyBar } from "@/components/buyBar";
import { pageTitle } from "@/components/pageTitle";
import { itemsFor } from "@/lib/catalogue";
import type { PortraitTheme } from "@/lib/portraits";
import { currencyOf, formatPrice } from "@/lib/money";
import { portraitPrice } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";
import { type ChoiceProps, BackToWall, DeliveryLine, FRAMES, SaveGift, giftDetail } from "./choices";
import GiftIcon from "./GiftIcon";
import ProductView, { dimensions } from "./ProductView";
import EditPicture from "./EditPicture";
import { Room } from "./Wall";
import { CloseUp } from "./PortraitDialog";
import { PRODUCTS, PRINT_SIZES, TILE_SIZE, type PortraitOptions, CLOTHES_COLOURS, CLOTHES_SIZES } from "@/lib/portraitOptions";

/** The same sizes in every country: only the maker behind them differs. */
const SIZES = [TILE_SIZE, ...PRINT_SIZES] as const;
/** The gift hangs at its true size, so the view comes closer for the small ones. */
const VIEW: Record<(typeof SIZES)[number], number> = { "20 × 20": 3.4, "30 × 40": 2.3, "40 × 60": 1.9, "60 × 80": 1.5 };
const CLOTH = { White: "#fdfbf6", Black: "#171412" };

/** What can be chosen. Phones show one part at a time, under its tab; tablets and the web show them all. */
type Part = { id: "gift" | "size" | "colour"; title: string; value: string; columns: string; choices: ReactNode };

function Choice({ chosen, onChoose, children, className = "" }: { chosen: boolean; onChoose: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" aria-pressed={chosen} onClick={onChoose}
      className={`flex min-w-0 flex-col items-center justify-center rounded-[18px] font-bold hover:bg-white-hover aria-pressed:bg-[#ffe98a] md:not-aria-pressed:not-hover:bg-white ${className}`}>
      {children}
    </button>
  );
}

function Dot({ colour }: { colour: string }) {
  return <span className="size-[clamp(34px,6svh,52px)] shrink-0 rounded-full shadow-[inset_0_0_0_1px_#14141433] md:size-6" style={{ background: colour }} />;
}

/** The choice for a single picture: what to put it on, seen on the wall at its true size. A size and a frame are already chosen. */
export default function ChooseProduct({ theme, picture: source, options, change, guess, save, editing, adding, error }: ChoiceProps & { theme: PortraitTheme; picture: string }) {
  const [tab, setTab] = useState<Part["id"]>("gift");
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
  const size = tile ? TILE_SIZE : printSize;
  const [width, height] = dimensions(options, false);
  // Tiles have no oak frame.
  const as = (product: PortraitOptions["product"]) => ({ product, frame: product === "tile" && frame === "oak" ? "black" as const : frame });
  const { name, item } = PRODUCTS.find(({ id }) => id === product)!;
  const detail = giftDetail(options);
  const currency = currencyOf(country);
  const cart = { available, price: formatPrice(portraitPrice(detail, currency), currency, true), editing, adding, error };

  const parts: Part[] = [{
    id: "gift", title: "Gift", value: name, columns: "grid-cols-4",
    choices: products.map((gift) => (
      <Choice key={gift.id} chosen={gift.id === product} onChoose={() => change(as(gift.id))} className="h-(--row) gap-1.5 text-[12px]/[1.2] max-[350px]:text-[11px]/[1.2] md:text-[11.5px]/[1.2] lg:text-[13px]/[1.2]">
        <GiftIcon gift={gift.id} />
        <span className="whitespace-nowrap">{gift.name}</span>
      </Choice>
    )),
  }];
  const both = "h-[calc(var(--row)*2+6px)] gap-2.5 md:h-12";
  if (framed) parts.push({
    id: "size", title: "Size", value: `${size} cm`, columns: "grid-cols-4",
    choices: SIZES.map((option) => {
      const [w, h] = option.split(" × ").map(Number);
      return (
        <Choice key={option} chosen={option === size} className={`${both} text-[13px]/[1.2] whitespace-nowrap`}
          onChoose={() => change(option === TILE_SIZE ? as("tile") : { product: "print", printSize: option })}>
          <span aria-hidden className="grid h-15 place-items-center md:hidden">
            <span className="rounded-[3px] border-2 border-ink" style={{ width: w * 0.75, height: h * 0.75 }} />
          </span>
          {option}
        </Choice>
      );
    }),
  }, {
    id: "colour", title: "Frame", value: FRAMES[frame].name, columns: tile ? "grid-cols-2" : "grid-cols-3",
    choices: (tile ? ["black", "white"] as const : ["black", "white", "oak"] as const).map((option) => (
      <Choice key={option} chosen={option === frame} onChoose={() => change({ frame: option })} className={`${both} text-[13.5px] md:flex-row`}>
        <Dot colour={FRAMES[option].colour} />{FRAMES[option].name}
      </Choice>
    )),
  });
  if (clothes) parts.push({
    id: "size", title: "Size", value: clothesSize, columns: "grid-cols-5",
    choices: CLOTHES_SIZES.map((option) => (
      <Choice key={option} chosen={option === clothesSize} onChoose={() => change({ clothesSize: option })} className={`${both} text-[17px] md:text-[14px]`}>{option}</Choice>
    )),
  }, {
    id: "colour", title: "Colour", value: colour, columns: "grid-cols-2",
    choices: CLOTHES_COLOURS.map((option) => (
      <Choice key={option} chosen={option === colour} onChoose={() => change({ colour: option })} className={`${both} text-[13.5px] md:flex-row`}>
        <Dot colour={CLOTH[option]} />{option}
      </Choice>
    )),
  });
  const shown = parts.some(({ id }) => id === tab) ? tab : "gift";

  return (
    // Phones: everything on one screen, and the picture takes the height that is left.
    <div style={{ "--row": "clamp(56px, 10svh, 84px)" } as CSSProperties}
      className="mx-auto flex max-w-6xl flex-col max-md:min-h-[calc(100svh-58px)] max-md:pb-[calc(114px+env(safe-area-inset-bottom))] md:grid md:grid-cols-[1.35fr_minmax(336px,1fr)] md:gap-7 md:px-6 md:pt-2 md:pb-10 lg:gap-13">
      <div className="relative min-h-[150px] flex-1 md:sticky md:top-[84px] md:h-[clamp(520px,100svh-124px,672px)] md:self-start">
        {framed
          ? <Room pictures={[{ src: source, crop }]} width={width} height={height} frame={frame} zoom={VIEW[size]} quality={90} eager
              label={`Your portrait on the wall, ${detail}`} sizes="(max-width: 767px) 190vw, 1200px" className="room-gift absolute! inset-0 md:rounded-[34px]" />
          : <div role="img" aria-label={`Your portrait: ${name}`} className="absolute inset-0 bg-[#efe3cd] md:rounded-[34px]">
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
      <div className="flex flex-col md:min-h-[clamp(520px,100svh-124px,672px)]">
        <div className="max-md:hidden"><BackToWall editing={editing} /></div>
        <h1 className={`max-md:sr-only ${pageTitle}`}>Make it yours</h1>
        <div role="group" aria-label="What to change" className="grid h-[62px] auto-cols-fr grid-flow-col shadow-[inset_0_-1px_0_#1414141f] md:hidden">
          {parts.map(({ id, title, value }) => (
            <button type="button" key={id} aria-pressed={id === shown} onClick={() => setTab(id)}
              className="flex min-w-0 flex-col items-center justify-center aria-pressed:shadow-[inset_0_-3px_0_var(--color-toy-red)]">
              <span className="text-[12.5px]/[1.35] font-semibold text-ink/65">{title}</span>
              <span className="text-[14.5px]/[1.3] font-extrabold whitespace-nowrap max-[350px]:text-[13px]/[1.3]">{value}</span>
            </button>
          ))}
        </div>
        {parts.map(({ id, title, value, columns, choices }) => (
          <div key={id} role="group" aria-label={title} className={`md:mt-5 ${id === shown ? "" : "max-md:hidden"}`}>
            <p className="mb-2 flex items-baseline justify-between text-[15px] font-extrabold max-md:hidden">
              {title}<span className="font-semibold text-ink/65">{value}</span>
            </p>
            <div className={`grid gap-1.5 max-md:h-[calc(var(--row)*2+6px)] max-md:px-3 max-md:pt-2 max-md:box-content max-[350px]:gap-x-1 max-[350px]:px-2 ${columns}`}>{choices}</div>
          </div>
        ))}
        <div className={`${buyBar} before:hidden md:mt-auto md:pt-7`}>
          <DeliveryLine className="md:justify-start" guess={location} country={country} item={item} available={available} />
          <SaveGift {...cart} onSave={() => save()} />
        </div>
      </div>
    </div>
  );
}
