"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Suspense, use, useState } from "react";
import {
  BookOpen, Coffee, Download, Frame, LayoutGrid, Mail, RectangleHorizontal, Shirt,
  Sticker, Tablet, type LucideIcon,
} from "lucide-react";
import CountryButton from "@/components/CountryButton";
import Reveal from "@/components/home/Reveal";
import { itemsFor, type CatalogueId, type CatalogueItem } from "@/lib/catalogue";
import { currencyOf, formatPrice, GIFT_PRICE_PLACEHOLDER, type Currency } from "@/lib/money";
import { CATALOGUE_PRICES } from "@/lib/prices";
import { SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";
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

/** The country the visitor seems to be in, known shortly after the page itself. */
type Guess = Promise<string | null>;

// A little softer than the product tints, so the picture blends into the white card.
const backdrops: Record<ShopProduct["id"], string> = {
  portrait: "bg-[#e3d7f7]",
  storybook: "bg-[#d3eee0]",
  "action-figure": "bg-[#d0e7f6]",
};

/** Below the prices. Delivery is free, except for an order with only stickers or cards (lib/catalogue.ts). */
const deliveries: Record<ShopProduct["id"], string> = {
  portrait: "Free delivery on tiles, prints, pillows, mugs and apparel",
  storybook: "Free delivery on printed books",
  "action-figure": "Delivery is added in the cart",
};

function PricesHere({ gift, guess }: { gift: ShopProduct["id"]; guess: Guess }) {
  const country = useCountry(use(guess));
  return <Prices items={itemsFor(gift, country)} currency={currencyOf(country)} />;
}

/** Without a currency the amounts stay empty, until the country is known. */
function Prices({ items, currency }: { items: CatalogueItem[]; currency?: Currency }) {
  // Seven rows need to sit closer together than two or three.
  const long = items.length > 3;
  return (
    <dl aria-label="Prices">
      {items.map(({ id, name, note }) => {
        const [Icon, colour] = looks[id];
        const price = CATALOGUE_PRICES[id];
        return (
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
            <dd className="font-display text-base/[1.2] font-normal tracking-[-.02em] whitespace-nowrap tabular-nums min-[701px]:text-xl/[1.2]">{!price ? GIFT_PRICE_PLACEHOLDER : currency && formatPrice(price[currency], currency, true)}</dd>
          </div>
        );
      })}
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
  const [selected, select] = useState<ShopProduct>(() => SHOP_PRODUCTS.find(({ id }) => id === "portrait")!);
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
        {SHOP_PRODUCTS.map((product) => (
          <button key={product.id} type="button" aria-pressed={selected.id === product.id} onClick={() => select(product)}
            className="min-h-11 rounded-[14px] px-[clamp(6px,2.8vw,16px)] font-display text-[clamp(11px,3.2vw,14px)]/[1.2] tracking-[-.02em] whitespace-nowrap hover:bg-white aria-pressed:bg-cream-deep aria-pressed:hover:bg-[#fff3d3] min-[701px]:px-5">
            {product.label}
          </button>
        ))}
      </div>
      {/* One tall block, so it takes as long as the questions below it. */}
      <Reveal className="[--reveal-time:600ms]">
        <section aria-live="polite" aria-atomic="true"
          className="min-h-[430px] overflow-hidden rounded-[21px] bg-white p-[9px] shadow-[0_0_0_1px_#30190018,0_8px_18px_#3e250508] min-[701px]:grid min-[701px]:grid-cols-[44%_1fr] min-[701px]:rounded-[25px] min-[701px]:p-[13px]">
          <div className={`relative grid h-[clamp(166px,52vw,235px)] place-items-center overflow-hidden rounded-2xl min-[701px]:h-auto ${backdrops[selected.id]}`}>
            {/* The picture fades out at its sides on phones, and at the top and bottom beside the list. */}
            <Image src={`/home/product-${selected.id}.webp`} alt="" width={420} height={420} sizes="(max-width: 700px) 220px, 420px"
              className="absolute h-[113%] w-auto mask-[linear-gradient(to_right,transparent,black_14%_86%,transparent)] min-[701px]:h-auto min-[701px]:w-full min-[701px]:mask-[linear-gradient(transparent,black_10%_90%,transparent)]" />
          </div>
          <div className="self-center px-2.5 pt-5 min-[701px]:px-[clamp(20px,3.3vw,48px)] min-[701px]:py-[30px]">
            <h3 className="font-display text-[21px]/[1.2] tracking-[-.02em] min-[701px]:text-[27px]/[1.2]">{selected.label}</h3>
            <p className="my-1.5 text-[13px] font-medium text-[#60584d] min-[701px]:mt-[7px] min-[701px]:mb-[21px] min-[701px]:text-[15px]">{selected.blurb}</p>
            <Suspense fallback={<Prices items={itemsFor(selected.id)} />}>
              <PricesHere gift={selected.id} guess={guess} />
            </Suspense>
          </div>
        </section>
      </Reveal>
      <p className="mt-4 text-center text-[13px] font-medium text-[#685e52]">{deliveries[selected.id]}</p>
    </div>
  );
}
