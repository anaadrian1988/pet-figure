"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, type CSSProperties } from "react";
import { buyBar } from "@/components/buyBar";
import ChoiceTabs, { Choice, type Part } from "@/components/ChoiceTabs";
import { pageTitle } from "@/components/pageTitle";
import { itemsFor } from "@/lib/catalogue";
import type { PortraitTheme } from "@/lib/portraits";
import { currencyOf, formatPrice } from "@/lib/money";
import { portraitPrice } from "@/lib/prices";
import { GIFTS_LINK } from "@/lib/shop";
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

function Dot({ colour }: { colour: string }) {
  return <span className="size-[clamp(34px,6svh,52px)] shrink-0 rounded-full shadow-[inset_0_0_0_1px_#14141433] md:size-6" style={{ background: colour }} />;
}

type Props = ChoiceProps & {
  theme: PortraitTheme; picture: string;
  /** Keeps the portrait for the gift page, and says where that is. */
  takeAlong: () => string;
};

/**
 * The choice for a single picture: what to put it on, seen on the wall at its true size. A size and a frame are already chosen.
 * Mugs, clothes and the like have their own page, and the portrait goes along.
 */
export default function ChooseProduct({ theme, picture: source, options, change, guess, save, editing, adding, error, takeAlong }: Props) {
  const router = useRouter();
  const crop = options.edits[0]?.crop;
  const location = use(guess);
  const country = useCountry(location);
  const { product, printSize, frame, clothesSize, colour } = options;

  const sent = new Set(itemsFor("portrait", country).flatMap((item) => (item.withGifts ? [] : [item.id])));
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
  const total = portraitPrice(detail, currency);
  const cart = { available, price: formatPrice(total, currency, true), editing, adding, error };

  const parts: Part[] = [{
    id: "gift", title: "Gift", value: name, columns: "grid-cols-4",
    choices: <>{products.map((gift) => (
      <Choice key={gift.id} chosen={gift.id === product} onChoose={() => change(as(gift.id))} className="h-(--row) gap-1.5 text-[12px]/[1.2] max-[350px]:text-[11px]/[1.2] md:text-[11.5px]/[1.2] lg:text-[13px]/[1.2]">
        <GiftIcon gift={gift.id} />
        <span className="whitespace-nowrap">{gift.name}</span>
      </Choice>
    ))}
      <Link href={GIFTS_LINK.href} onNavigate={(event) => { event.preventDefault(); router.push(takeAlong()); }}
        className="col-span-4 mt-1 flex h-[calc(var(--row)-6px)] items-center gap-3 rounded-[18px] bg-white px-4 shadow-[inset_0_0_0_1px_#14141417] hover:bg-white-hover md:h-16">
        <span className="flex gap-2">{(["mug", "tshirt", "hoodie"] as const).map((gift) => <GiftIcon key={gift} gift={gift} size={24} />)}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14.5px]/[1.3] font-extrabold">{GIFTS_LINK.label}</span>
          <span className="block text-[12.5px]/[1.35] text-[#494640]">With the same portrait</span>
        </span>
        <ChevronRight size={20} className="flex-none" aria-hidden />
      </Link>
    </>,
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

  return (
    // Phones: everything on one screen, and the picture takes the height that is left.
    <div style={{ "--row": "clamp(56px, 10svh, 84px)" } as CSSProperties}
      className="mx-auto flex max-w-6xl flex-col max-md:min-h-[calc(100svh-58px)] max-md:pb-[calc(132px+env(safe-area-inset-bottom))] md:grid md:grid-cols-[1.35fr_minmax(336px,1fr)] md:gap-7 md:px-6 md:pt-2 md:pb-10 lg:gap-13">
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
        <ChoiceTabs parts={parts} />
        <div className={`${buyBar} before:hidden md:mt-auto md:pt-7`}>
          <DeliveryLine className="md:mx-0 md:justify-start md:text-left" guess={location} country={country} item={item} total={total} available={available} />
          <SaveGift {...cart} onSave={() => save()} />
        </div>
      </div>
    </div>
  );
}
