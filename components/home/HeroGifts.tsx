"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Suspense, use, useRef, useState } from "react";
import { giftsFor } from "@/lib/gifts";
import { currencyOf, type Currency } from "@/lib/money";
import { CATALOGUE_PRICES, giftPriceFrom, giftPriceText } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";

/** The pictures at the top of the homepage. `id` is a gift in lib/gifts.ts; portraits have their own page. */
const SLIDES = [
  { id: "portrait", src: "/home/hero-royal-dog.webp", alt: "A black dog painted as a king, on the wall above the photo it was made from", at: "object-[42%_60%]" },
  { id: "mug", src: "/home/gifts/mug-archie.webp", alt: "A mug with a black dog in a crown, called Archie", at: "" },
  { id: "pillow", src: "/home/gifts/pillow.webp", alt: "A pillow with a woman hugging her dog", at: "" },
  { id: "hoodie", src: "/home/gifts/hoodie.webp", alt: "A white hoodie with two dogs", at: "object-[50%_40%]" },
  { id: "blanket", src: "/home/gifts/blanket.webp", alt: "A blanket with sleeping puppies", at: "" },
];

type Guess = Promise<string | null>;
type Slide = (typeof SLIDES)[number] & { name: string; href: string; price?: string };

/** Only what is sent to the visitor's country, with its prices once that country is known. */
function slidesFor(country: Parameters<typeof giftsFor>[0], currency?: Currency): Slide[] {
  const kinds = giftsFor(country);
  return SLIDES.flatMap((slide) => {
    if (slide.id === "portrait") {
      const amount = currency && CATALOGUE_PRICES["portrait-digital"]?.[currency];
      return { ...slide, name: "Portraits", href: "/portrait", price: amount && currency ? `From ${giftPriceText(amount, currency)}` : undefined };
    }
    const kind = kinds.find(({ id }) => id === slide.id);
    return kind ? { ...slide, name: kind.many, href: `/gifts/${kind.id}`, price: currency && giftPriceFrom(kind, currency) } : [];
  });
}

const arrow = "absolute bottom-2 grid size-11 lg:bottom-6 lg:size-12 place-items-center rounded-full bg-white btn-tint max-md:hidden";

/** Swiped on phones, where the next picture shows at the side; with arrows from `md`. Never moves by itself. */
function Slides({ slides }: { slides: Slide[] }) {
  const row = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  function onScroll() {
    const list = row.current;
    if (!list) return;
    const [first, second] = list.children as HTMLCollectionOf<HTMLElement>;
    // The last picture never reaches the left side.
    const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
    setCurrent(atEnd ? slides.length - 1 : Math.round(list.scrollLeft / (second.offsetLeft - first.offsetLeft)));
  }

  function step(by: number) {
    const list = row.current;
    if (!list) return;
    const next = (current + by + slides.length) % slides.length;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: next * list.clientWidth, behavior: calm ? "instant" : "smooth" });
  }

  return (
    <div role="group" aria-label="Our gifts" className="relative">
      <ul ref={row} onScroll={onScroll}
        className="relative flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 [scrollbar-width:none] md:scroll-px-0 md:gap-0 md:rounded-3xl md:px-0 [&::-webkit-scrollbar]:hidden">
        {slides.map(({ id, src, alt, at, name, href, price }, i) => (
          <li key={id} className="w-[calc(100%-24px)] shrink-0 snap-start md:w-full">
            <Link href={href} className="relative block aspect-[5/4] overflow-hidden rounded-[20px] bg-[#dfc3a4] focus-visible:-outline-offset-4 md:aspect-[10/9] md:rounded-3xl">
              <Image src={src} alt={alt} fill preload={i === 0} quality={90} className={`object-cover ${at}`}
                sizes="(min-width: 1152px) 580px, (min-width: 768px) 50vw, 90vw" />
              <span className="absolute bottom-3 left-3 flex h-[34px] items-center gap-2 rounded-full bg-white px-3.5 text-[13px] whitespace-nowrap lg:bottom-6 lg:left-6 lg:h-12 lg:gap-2.5 lg:px-5 lg:text-base">
                <span className="font-extrabold uppercase">{name}</span>
                {price && <span className="font-medium text-ink/75 tabular-nums">{price}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" aria-label="Previous gift" className={`${arrow} right-15 lg:right-20`} onClick={() => step(-1)}><ChevronLeft size={22} aria-hidden /></button>
      <button type="button" aria-label="Next gift" className={`${arrow} right-2 lg:right-6`} onClick={() => step(1)}><ChevronRight size={22} aria-hidden /></button>
      <div aria-hidden className="mt-3.5 flex justify-center gap-1.5 md:hidden">
        {slides.map(({ id }, i) => (
          <span key={id} className={`h-2 rounded-full bg-ink transition-[width] duration-200 motion-reduce:transition-none ${i === current ? "w-[26px]" : "w-2 opacity-20"}`} />
        ))}
      </div>
    </div>
  );
}

function SlidesHere({ guess }: { guess: Guess }) {
  const country = useCountry(use(guess));
  return <Slides slides={slidesFor(country, currencyOf(country))} />;
}

export default function HeroGifts({ guess }: { guess: Guess }) {
  return <Suspense fallback={<Slides slides={slidesFor(null)} />}><SlidesHere guess={guess} /></Suspense>;
}
