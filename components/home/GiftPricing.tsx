"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Suspense, use, useState } from "react";
import {
  BookOpen, Coffee, Cookie, createLucideIcon, Download, Frame, Gift, GlassWater, Layers, LayoutGrid, Mail, PawPrint,
  RectangleHorizontal, Shirt, Sticker, Tablet, type LucideIcon,
} from "lucide-react";
import CountryButton from "@/components/CountryButton";
import DeliveryRule from "@/components/DeliveryRule";
import Reveal from "@/components/home/Reveal";
import { itemsFor, type CatalogueId } from "@/lib/catalogue";
import type { Country } from "@/lib/countries";
import { giftsFor } from "@/lib/gifts";
import { currencyOf, type Currency } from "@/lib/money";
import { CATALOGUE_PRICES, giftPriceText, lowestGiftPrice } from "@/lib/prices";
import { GIFTS_LINK, SHOP_PRODUCTS } from "@/lib/shop";
import { useCountry } from "@/lib/useCountry";

/** The picture and colour of each product in lib/catalogue.ts. */
export const looks: Record<CatalogueId, [LucideIcon, string]> = {
  "portrait-digital": [Download, "bg-toy-sky"],
  "portrait-tile": [LayoutGrid, "bg-toy-peach"],
  "portrait-print": [Frame, "bg-toy-lavender"],
  "portrait-pillow": [RectangleHorizontal, "bg-toy-mint"],
  "portrait-mug": [Coffee, "bg-cream-deep"],
  "portrait-apparel": [Shirt, "bg-toy-sky"],
  "portrait-card": [Mail, "bg-toy-peach"],
  "storybook-digital": [Tablet, "bg-toy-lavender"],
  "storybook-print": [BookOpen, "bg-toy-mint"],
  "figure-digital": [Download, "bg-toy-sky"],
  "figure-sticker": [Sticker, "bg-toy-mint"],
  "figure-card": [Mail, "bg-toy-peach"],
};

const Hoodie = createLucideIcon("hoodie", [
  ["path", { d: "M8 7c0-3 1.6-5 4-5s4 2 4 5l4.5 3L19 21h-3v1H8v-1H5L3.5 10Z", key: "body" }],
  ["path", { d: "M8 7c1 2 2.4 3 4 3s3-1 4-3", key: "hood" }],
  ["path", { d: "m9 18 1-3h4l1 3", key: "pocket" }],
]);
/** The same for each gift in lib/gifts.ts. One that isn't here gets a present. */
const giftLooks: Partial<Record<string, [LucideIcon, string]>> = {
  mug: [Coffee, "bg-cream-deep"],
  glass: [GlassWater, "bg-toy-sky"],
  tshirt: [Shirt, "bg-toy-peach"],
  hoodie: [Hoodie, "bg-toy-lavender"],
  pillow: [RectangleHorizontal, "bg-toy-mint"],
  blanket: [Layers, "bg-cream-deep"],
  bowl: [PawPrint, "bg-toy-sky"],
  "treat-jar": [Cookie, "bg-toy-peach"],
};

/** The country the visitor seems to be in, known shortly after the page itself. */
type Guess = Promise<string | null>;

/** The same three as the buttons at the top of the homepage (GiftChoices.tsx). */
const TABS = [
  ...SHOP_PRODUCTS.flatMap(({ id, label, blurb }) => (id === "action-figure" ? [] : [{ id, label, blurb }])),
  { id: "gifts" as const, label: GIFTS_LINK.label, blurb: "Your face on a mug, T-shirt or hoodie." },
];
type Tab = (typeof TABS)[number];

/**
 * The colour behind each picture, a little softer than the product tints, so it blends into the white card.
 * And where the picture fades out: at its sides on phones, at the top and bottom beside the list.
 */
const FADE = "mask-[linear-gradient(to_right,transparent,black_14%_86%,transparent)]";
const pictures: Record<Tab["id"], { backdrop: string; fade: string }> = {
  portrait: { backdrop: "bg-[#e3d7f7]", fade: FADE },
  storybook: { backdrop: "bg-[#d3eee0]", fade: FADE },
  // The sleeve comes close to the side.
  gifts: { backdrop: "bg-[#d0e7f6]", fade: "mask-[linear-gradient(to_right,transparent,black_4%_96%,transparent)]" },
};

type Row = { id: string; name: string; note?: string; look: [LucideIcon, string]; amount: number; from?: boolean };

/** What is sold in the visitor's country. Without a currency the amounts stay empty, until the country is known. */
function rowsFor(tab: Tab["id"], country: Country | null, currency?: Currency): Row[] {
  if (tab === "gifts") {
    return giftsFor(country).map((kind) => ({
      id: kind.id, name: kind.many, look: giftLooks[kind.id] ?? [Gift, "bg-cream-deep"],
      ...(currency ? lowestGiftPrice(kind, currency) : { amount: 0 }),
    }));
  }
  return itemsFor(tab, country).filter((item) => !item.withGifts).map(({ id, name, note }) => {
    const price = CATALOGUE_PRICES[id];
    return { id, name, note, look: looks[id], amount: (currency && price?.[currency]) ?? 0, from: price?.from };
  });
}

function PricesHere({ tab, guess }: { tab: Tab["id"]; guess: Guess }) {
  const country = useCountry(use(guess));
  return <Prices tab={tab} country={country} currency={currencyOf(country)} />;
}

function Prices({ tab, country = null, currency }: { tab: Tab["id"]; country?: Country | null; currency?: Currency }) {
  const rows = rowsFor(tab, country, currency);
  // Eight rows need to sit closer together than two or three.
  const long = rows.length > 3;
  return (
    <dl aria-label="Prices">
      {rows.map(({ id, name, note, look: [Icon, colour], amount, from }) => (
        <div key={id} className={`flex items-center justify-between border-[#30190018] not-first:border-t gap-2.5 text-sm/[1.4] font-extrabold min-[701px]:gap-3.5 min-[701px]:text-base/[1.4] ${long ? "py-2" : "py-3 min-[701px]:py-3.5"}`}>
          <dt className="flex items-center gap-2.5 min-[701px]:gap-3.5">
            <span className={`grid aspect-square flex-none place-items-center text-[#382d26] ${colour} ${
              long ? "w-[34px] rounded-[11px] min-[701px]:w-[37px]" : "w-[39px] rounded-[11px] min-[701px]:w-12 min-[701px]:rounded-[14px]"}`}>
              <Icon className="h-auto w-[49%]" strokeWidth={1.8} aria-hidden />
            </span>
            <span>
              {name}
              {note && <small className="mt-0.5 block text-[11.5px] font-medium text-[#685e52] min-[701px]:text-[13px]">{note}</small>}
            </span>
          </dt>
          <dd className="whitespace-nowrap">
            {currency && from && <span className="mr-[5px] text-[13px] font-semibold text-[#685e52]">From</span>}{" "}
            <span className="font-display text-base/[1.2] font-normal tracking-[-.02em] tabular-nums min-[701px]:text-xl/[1.2]">{currency && giftPriceText(amount, currency)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function DeliveryTo({ guess }: { guess: Guess }) {
  return <>Delivery to <CountryButton guess={use(guess)} /></>;
}

/**
 * Next keeps the homepage's state while the visitor is on another page. A new visit through a link starts at
 * Portrait again; the browser's Back button still brings back the gift they had chosen.
 */
export default function GiftPricing(props: { guess: Guess }) {
  const { bfcacheId } = useRouter();
  return <GiftPrices key={bfcacheId} {...props} />;
}

function GiftPrices({ guess }: { guess: Guess }) {
  const [selected, select] = useState<Tab>(TABS[0]);
  const { backdrop, fade } = pictures[selected.id];
  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-[972px] py-[38px] leading-[1.4] min-[701px]:w-[calc(100%-48px)] min-[701px]:py-[clamp(42px,6vw,76px)]">
      <h2 id="gift-pricing-title" className="text-center font-display text-[clamp(27px,3.2vw,36px)]/[1.2] tracking-[-.02em]">
        Gift <span className="text-toy-red">pricing</span>
      </h2>
      {/* The line keeps its height while the country is on its way, so nothing below it moves. */}
      <div className="mt-1.5 flex h-6 items-center justify-center gap-x-1.5 text-[13px] font-medium text-[#54504a] min-[701px]:mt-2 min-[701px]:text-[15px]">
        <Suspense><DeliveryTo guess={guess} /></Suspense>
      </div>
      <div className="mt-4 mb-5 flex justify-center gap-[3px] min-[701px]:mt-6 min-[701px]:mb-7 min-[701px]:gap-[7px]" role="group" aria-label="Gift type">
        {TABS.map((tab) => (
          <button key={tab.id} type="button" aria-pressed={selected.id === tab.id} onClick={() => select(tab)}
            className="min-h-11 rounded-[14px] px-[clamp(6px,2.8vw,16px)] font-display text-[clamp(11px,3.2vw,14px)]/[1.2] tracking-[-.02em] whitespace-nowrap hover:bg-white aria-pressed:bg-cream-deep aria-pressed:hover:bg-[#fff3d3] min-[701px]:px-5">
            {tab.label}
          </button>
        ))}
      </div>
      {/* One tall block, so it takes as long as the questions below it. */}
      <Reveal className="[--reveal-time:600ms]">
        <section aria-live="polite" aria-atomic="true"
          className="min-h-[430px] overflow-hidden rounded-[21px] bg-white p-[9px] shadow-[0_0_0_1px_#30190018,0_8px_18px_#3e250508] min-[701px]:grid min-[701px]:grid-cols-[44%_1fr] min-[701px]:rounded-[25px] min-[701px]:p-[13px]">
          <div className={`relative grid h-[clamp(166px,52vw,235px)] place-items-center overflow-hidden rounded-2xl min-[701px]:h-auto ${backdrop}`}>
            <Image src={`/home/product-${selected.id}.webp`} alt="" width={420} height={420} sizes="(max-width: 700px) 220px, 420px"
              className={`absolute h-[113%] w-auto ${fade} min-[701px]:h-auto min-[701px]:w-full min-[701px]:mask-[linear-gradient(transparent,black_10%_90%,transparent)]`} />
          </div>
          <div className="self-center px-2.5 pt-5 min-[701px]:px-[clamp(20px,3.3vw,48px)] min-[701px]:py-[30px]">
            <h3 className="font-display text-[21px]/[1.2] tracking-[-.02em] min-[701px]:text-[27px]/[1.2]">{selected.label}</h3>
            <p className="my-1.5 text-[13px] font-medium text-[#60584d] min-[701px]:mt-[7px] min-[701px]:mb-[21px] min-[701px]:text-[15px]">{selected.blurb}</p>
            <Suspense fallback={<Prices tab={selected.id} />}>
              <PricesHere tab={selected.id} guess={guess} />
            </Suspense>
          </div>
        </section>
      </Reveal>
      <DeliveryRule guess={guess} className="mt-4 text-center text-[13px]/[1.5] text-[#685e52]" />
    </div>
  );
}
