"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, use } from "react";
import { giftsFor, type GiftKind } from "@/lib/gifts";
import { currencyOf, type Currency } from "@/lib/money";
import { giftPriceFrom } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";

/** The order here, and what is in each picture (public/home/gifts). */
const PICTURES: Record<string, string> = {
  mug: "A mug with an orange inside and a golden retriever called Milo",
  tshirt: "A white T-shirt with a kitten called Luna",
  hoodie: "A white hoodie with two dogs",
  pillow: "A pillow with a woman hugging her dog",
  blanket: "A blanket with sleeping puppies",
  glass: "A pint glass with a dachshund",
  bowl: "A pet bowl with a spaniel called Teddy",
  "treat-jar": "A treat jar with a cat called Ginger",
};
const ORDER = Object.keys(PICTURES);

/**
 * Which pictures are twice as wide, so that every row is full: two in a row on phones, four from `md`. By the number
 * of gifts sent to the visitor's country. Only the mug, pillow, bowl and jar have a wide picture.
 */
const WIDE: Record<number, { phone: string[]; web: string[] }> = {
  8: { phone: ["mug", "pillow"], web: ["mug", "pillow", "bowl", "treat-jar"] },
  7: { phone: ["mug", "pillow", "bowl"], web: ["mug"] },
};
/** With all eight, the web's second row ends with the pillow. */
const LAST: Record<string, string> = { pillow: "md:order-1", bowl: "md:order-2", "treat-jar": "md:order-2" };

function Gift({ kind, currency, count }: { kind: GiftKind; currency?: Currency; count: number }) {
  const { id, many } = kind;
  const phone = WIDE[count]?.phone.includes(id);
  const web = WIDE[count]?.web.includes(id);
  // Beside a wide picture the others are taller, so that both end on the same line.
  const beside = count === 8 || (count === 7 && ["tshirt", "hoodie"].includes(id));
  return (
    <li className={`${phone ? "col-span-2" : ""} ${web ? "md:col-span-2" : "md:col-span-1"} ${count === 8 ? LAST[id] ?? "" : ""}`}>
      <Link href={`/gifts/${id}`} className="group block">
        <span className={`relative block overflow-hidden rounded-2xl bg-[#dfc3a4] ${phone ? "aspect-[16/10]" : "aspect-square"} ${web ? "md:aspect-[16/10]" : beside ? "md:aspect-[0.7645]" : "md:aspect-square"}`}>
          <Image src={`/home/gifts/${id}.webp`} alt={PICTURES[id] ?? ""} fill
            sizes={`(min-width: 768px) ${web ? "560px" : beside ? "340px" : "270px"}, ${phone ? "100vw" : "50vw"}`}
            className="object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.03]" />
        </span>
        <span className={`mt-2.5 flex gap-0.5 ${phone ? "items-baseline justify-between" : "flex-col"} ${web ? "md:flex-row md:items-baseline md:justify-between" : "md:flex-col md:items-start"}`}>
          <span className="font-display text-[15px]/6 md:text-[17px]/6">{many}</span>
          <span className="min-h-[1lh] text-sm font-medium text-ink/75 tabular-nums md:text-[15px]">{currency && giftPriceFrom(kind, currency)}</span>
        </span>
      </Link>
    </li>
  );
}

function Gifts({ kinds, currency }: { kinds: readonly GiftKind[]; currency?: Currency }) {
  const place = (id: string) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
  return (
    // The gap is a share of the width, so the wide and the tall pictures keep the same height at every size.
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-x-[2.17%] md:gap-y-8">
      {[...kinds].sort((a, b) => place(a.id) - place(b.id)).map((kind) => <Gift key={kind.id} kind={kind} currency={currency} count={kinds.length} />)}
    </ul>
  );
}

function GiftsHere({ guess }: { guess: Promise<string | null> }) {
  const country = useCountry(use(guess));
  return <Gifts kinds={giftsFor(country)} currency={currencyOf(country)} />;
}

/** Every gift that is sent to the visitor's country, in large and small pictures. The gifts page has its own cards. */
export default function GiftPhotos({ guess }: { guess: Promise<string | null> }) {
  return <Suspense fallback={<Gifts kinds={giftsFor(null)} />}><GiftsHere guess={guess} /></Suspense>;
}
