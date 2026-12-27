"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpen, Coffee, Download, Frame, Mail, RectangleHorizontal, Shirt,
  Sticker, Tablet, type LucideIcon,
} from "lucide-react";
import Reveal from "@/components/home/Reveal";
import { SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";

type Format = { name: string; icon: LucideIcon; colour: string; note?: string };
const download = { name: "Digital download", icon: Download, colour: "bg-toy-sky" };
const card = { name: "Greeting card", icon: Mail, colour: "bg-toy-peach" };
const bundle = "Includes the digital download";

export const giftFormats: Record<ShopProduct["id"], Format[]> = {
  "action-figure": [
    { ...download, note: "PNG file" },
    { name: "Sticker", icon: Sticker, colour: "bg-toy-mint", note: bundle },
    { ...card, note: bundle },
  ],
  portrait: [
    download,
    { name: "Wall print", icon: Frame, colour: "bg-toy-lavender" },
    { name: "Mug", icon: Coffee, colour: "bg-cream-deep" },
    { name: "Apparel", icon: Shirt, colour: "bg-toy-mint" },
    { name: "Pillow", icon: RectangleHorizontal, colour: "bg-toy-lavender" },
    card,
  ],
  storybook: [
    { name: "Digital storybook", icon: Tablet, colour: "bg-toy-lavender" },
    { name: "Printed storybook", icon: BookOpen, colour: "bg-toy-mint" },
  ],
};

// A little softer than the product tints, so the picture blends into the white card.
const backdrops: Record<ShopProduct["id"], string> = {
  portrait: "bg-[#e3d7f7]",
  storybook: "bg-[#d3eee0]",
  "action-figure": "bg-[#d0e7f6]",
};

function Prices({ id, placeholder }: { id: ShopProduct["id"]; placeholder: string }) {
  const formats = giftFormats[id];
  // Six rows need to sit closer together than two or three.
  const long = formats.length > 3;
  return (
    <dl aria-label="Prices">
      {formats.map(({ name, icon: Icon, colour, note }) => (
        <div key={name} className={`flex items-center justify-between border-[#30190018] not-first:border-t gap-2.5 text-sm/[1.4] font-extrabold min-[701px]:gap-3.5 min-[701px]:text-base/[1.4] ${long ? "py-2" : "py-3 min-[701px]:py-3.5"}`}>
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
          <dd className="font-display text-base/[1.2] font-normal tracking-[-.02em] whitespace-nowrap tabular-nums min-[701px]:text-xl/[1.2]">{placeholder}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Next keeps the homepage's state while the visitor is on another page. A new visit through a link starts at
 * Portrait again; the browser's Back button still brings back the gift they had chosen.
 */
export default function GiftPricing({ placeholder }: { placeholder: string }) {
  const { bfcacheId } = useRouter();
  return <GiftPrices key={bfcacheId} placeholder={placeholder} />;
}

function GiftPrices({ placeholder }: { placeholder: string }) {
  const [selected, select] = useState<ShopProduct>(() => SHOP_PRODUCTS.find(({ id }) => id === "portrait")!);
  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-[972px] py-[38px] leading-[1.4] min-[701px]:w-[calc(100%-48px)] min-[701px]:py-[clamp(42px,6vw,76px)]">
      <h2 id="gift-pricing-title" className="text-center font-display text-[clamp(27px,3.2vw,36px)]/[1.2] tracking-[-.02em]">
        Gift <span className="text-toy-red">pricing</span>
      </h2>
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
            <Prices id={selected.id} placeholder={placeholder} />
          </div>
        </section>
      </Reveal>
      <p className="mt-4 text-center text-[13px] font-medium text-[#685e52]">Prices shown are placeholders.</p>
    </div>
  );
}
