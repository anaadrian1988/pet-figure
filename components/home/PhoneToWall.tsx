"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, use, useState } from "react";
import { currencyOf } from "@/lib/money";
import { CATALOGUE_PRICES, giftPriceText } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";

/** Who the portrait is of: the photo and the painting made from it, in public/portrait. */
const WHO = [
  { name: "Dog", file: "dog", alt: "A black dog painted as a king", at: "object-[50%_30%]" },
  { name: "Cat", file: "cat", alt: "A tabby cat painted as a king", at: "object-[50%_30%]" },
  { name: "You", file: "person", alt: "A woman painted as a queen", at: "object-[50%_20%]" },
  { name: "Family", file: "group", alt: "A family and their dog painted at court", at: "" },
];

function Price({ guess }: { guess: Promise<string | null> }) {
  const currency = currencyOf(useCountry(use(guess)));
  return <>From {giftPriceText(CATALOGUE_PRICES["portrait-digital"]?.[currency] ?? 0, currency)} · Digital or framed</>;
}

/** The yellow part of the homepage: tap who it is for and see their photo become a painting. */
export default function PhoneToWall({ guess }: { guess: Promise<string | null> }) {
  const [chosen, choose] = useState(0);

  return (
    <section aria-labelledby="wall-title" className="bg-create-yellow">
      <div className="mx-auto grid max-w-6xl px-4 pt-10 pb-9 sm:px-6 md:grid-cols-[1fr_clamp(290px,38vw,416px)] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-16 md:py-[70px] lg:gap-x-28 lg:pr-20">
        <div className="md:row-start-2">
          <h2 id="wall-title" className="font-display text-[25px]/[1.08] sm:text-3xl lg:text-[40px]/[1.08]">From your phone<br />to your wall</h2>
          <p className="mt-2 font-medium md:mt-3.5 lg:text-lg">One photo is all it takes. Pick who it is for.</p>
          <div role="group" aria-label="Who is in the picture" className="mt-[18px] flex gap-2 md:mt-6">
            {WHO.map(({ name }, i) => (
              <button key={name} type="button" aria-pressed={i === chosen} onClick={() => choose(i)}
                className="h-12 rounded-full bg-white px-5 font-extrabold transition-colors duration-150 hover:bg-white-hover aria-pressed:bg-ink aria-pressed:text-white max-[350px]:px-4">
                {name}
              </button>
            ))}
          </div>
        </div>
        {/* All four lie on top of each other, so nothing moves when another one is picked. */}
        <div className="relative mt-6 ml-8 aspect-[4/5] md:col-start-2 md:row-span-full md:mt-0 md:ml-0">
          {WHO.map(({ name, file, alt, at }, i) => (
            <div key={name} aria-hidden={i !== chosen} className={`absolute inset-0 transition-opacity duration-200 ease-out motion-reduce:transition-none ${i === chosen ? "" : "opacity-0"}`}>
              <div className="relative size-full border-[11px] border-[#171412] shadow-[0_2px_4px_#6b4a0055,14px_26px_44px_#6b4a0066] lg:border-[14px]">
                <Image src={`/portrait/royal-${file}.webp`} alt={alt} fill sizes="(min-width: 768px) 416px, 90vw" className={`object-cover ${at}`} />
              </div>
              <figure className="absolute -bottom-[22px] -left-[26px] w-[clamp(112px,35%,182px)] -rotate-6 bg-white px-2 pt-2 shadow-[0_10px_26px_#6b4a0070] md:-bottom-3.5 md:-left-[clamp(40px,6vw,76px)]">
                <Image src={`/portrait/photo-${file}.webp`} alt="The photo it was made from" width={180} height={180} className="aspect-square w-full object-cover" />
                <figcaption className="py-1.5 text-center text-sm font-extrabold lg:py-2 lg:text-base">Your photo</figcaption>
              </figure>
            </div>
          ))}
        </div>
        <div className="mt-[46px] flex items-center justify-between gap-3 md:row-start-3 md:mt-10 md:justify-start md:gap-7">
          <p>
            <span className="block text-[17px]/[1.35] font-extrabold uppercase md:text-lg/[1.35]">Portraits</span>
            <span className="block min-h-[1lh] text-sm font-medium tabular-nums max-[350px]:text-[13px] md:text-[15px]"><Suspense><Price guess={guess} /></Suspense></span>
          </p>
          <Link href="/portrait" className="btn-tint grid h-[46px] shrink-0 place-items-center rounded-full bg-ink px-6 text-[13px] font-extrabold text-white uppercase hover:bg-[#333] max-[350px]:px-4 md:h-[50px] lg:px-8 lg:text-sm">Shop now</Link>
        </div>
      </div>
    </section>
  );
}
