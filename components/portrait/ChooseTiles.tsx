"use client";

import Link from "next/link";
import { itemsFor } from "@/lib/catalogue";
import { useCountry } from "@/lib/useCountry";
import { Check, Plus } from "lucide-react";
import { use } from "react";
import { buyBar } from "@/components/buyBar";
import type { PortraitTheme } from "@/lib/portraits";
import { currencyOf, formatPrice } from "@/lib/money";
import { tilesPrice } from "@/lib/prices";
import { stepTitle } from "@/components/pageTitle";
import { type ChoiceProps, BackToWall, DeliveryLine, FrameChoice, SaveGift } from "./choices";
import EditPicture from "./EditPicture";
import { Framed } from "./Wall";

/** The choice for a pack: every scene large, all of them added from the start, and one tap leaves one out. */
export default function ChooseTiles({ theme, pictures: sources, options, change, guess, save, editing, adding, error }: ChoiceProps & { theme: Extract<PortraitTheme, { kind: "pack" }>; pictures: readonly string[] }) {

  const location = use(guess);
  const country = useCountry(location);
  const available = itemsFor("portrait", country).some(({ id }) => id === "portrait-tile");
  const { omitted, frame } = options;
  const count = sources.length - omitted.length;

  const toggle = (i: number) => change({
    omitted: omitted.includes(i) ? omitted.filter((index) => index !== i) : [...omitted, i],
  });

  const currency = currencyOf(country);
  const total = tilesPrice(count, currency);
  const cart = { available, count, price: formatPrice(total, currency, true), editing, adding, error };

  return (
    <div className="relative mx-auto max-w-[860px] px-4 pb-[223px] md:pb-0">
      <BackToWall editing={editing} />
      <div className="text-center">
        <h1 className={stepTitle}>Choose your tiles</h1>
        <p className="text-[13px] font-medium text-[#494640] md:mt-1.5 md:text-[16px]">20 × 20 cm each. Sticks on, no nails needed.</p>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-3.5 gap-y-5 md:mt-7 md:grid-cols-3 md:gap-x-7 md:gap-y-8">
        {sources.map((src, i) => {
          const added = !omitted.includes(i);
          return (
            <li key={i} className="relative scroll-mb-[222px]">
              {/* The tile sets its own size from the column: 20 cm is the whole width. */}
              <button type="button" aria-pressed={added} aria-label={theme.scenes[i].label} onClick={() => toggle(i)} className="block w-full scroll-mb-[222px] text-center [container-type:inline-size]">
                <span className={`block transition-opacity duration-200 [--cm:5cqw] ${added ? "" : "opacity-35"}`}>
                  <Framed picture={{ src, crop: options.edits[i]?.crop }} width={20} height={20} frame={frame} />
                </span>
                <span className="mt-2 block truncate text-[13px] font-bold md:text-[15px]">{theme.scenes[i].label}</span>
                <span className={`mt-1.5 mr-auto ml-[calc((100%-140px)/2)] flex h-11 w-[92px] items-center justify-center gap-1.5 rounded-full text-[13px] font-bold ${added ? "bg-ink text-white" : "bg-white shadow-[inset_0_0_0_1.5px_#14141433]"}`}>
                  {added ? <><Check size={15} strokeWidth={3} aria-hidden /> Added</> : <><Plus size={15} strokeWidth={3} aria-hidden /> Add</>}
                </span>
              </button>
              <EditPicture src={sources[i]} index={i} cart={added ? cart : undefined} save={save} tile={theme.scenes[i].label} options={options} change={change} />
            </li>
          );
        })}
      </ul>
      <div className={`${buyBar} md:sticky md:bottom-0 md:z-20 md:-mx-6 md:mt-8 md:bg-cream md:px-6 md:py-4`}>
        <div className="mb-1 flex items-center justify-between md:mb-2">
          <FrameChoice colours={["black", "white"]} value={frame} onChange={(frame) => change({ frame })} />
          <span className="text-sm font-bold">{count} selected</span>
        </div>
        <DeliveryLine guess={location} country={country} item="portrait-tile" total={total} available={available} />
        {!available ? <Link className="photo-button" href="/portrait/royal-court">Try a framed print</Link>
          : <SaveGift {...cart} onSave={() => save()} />}
      </div>
    </div>
  );
}
