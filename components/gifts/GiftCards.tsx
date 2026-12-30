"use client";

import Link from "next/link";
import { Suspense, use } from "react";
import { giftsFor, lookOn, PENCIL, type GiftKind, type GiftLook } from "@/lib/gifts";
import { currencyOf, type Currency } from "@/lib/money";
import { giftPriceFrom } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";
import GiftScene from "./GiftScene";

/** How a gift looks in the overview, where its first model and colour isn't the nicest. */
const SHOWN: Partial<Record<string, Partial<GiftLook>>> = { tshirt: { colour: "Black" } };

type GiftCardsProps = { guess: Promise<string | null>; eager?: boolean };

function Card({ kind, currency, eager }: { kind: GiftKind; currency?: Currency; eager?: boolean }) {
  const { id, many, places } = kind;
  const wanted = SHOWN[id];
  const model = kind.models.find((model) => model.id === wanted?.model) ?? kind.models[0];
  return (
    <Link href={`/gifts/${id}`} className="group flex h-full flex-col overflow-hidden rounded-[20px] bg-white shadow-[inset_0_0_0_1px_#14141412] md:rounded-[26px] md:transition md:duration-300 md:ease-out md:hover:shadow-[inset_0_0_0_1px_#14141412,0_12px_28px_rgba(20,20,20,0.13)] md:motion-safe:hover:-translate-y-1">
      <GiftScene eager={eager} label={`${many} with a drawing of a dog`} sizes="(max-width: 767px) 80vw, 440px" className="aspect-[6/5] w-full"
        pieces={[{ id, sources: ["/gifts/example.webp"], gift: { kind: id, ...lookOn(model, wanted), place: places?.[0] ?? "", style: PENCIL, name: "" } }]} />
      <span className="flex flex-col gap-0.5 px-3.5 pt-2.5 pb-3 md:px-[18px] md:pt-3.5 md:pb-4 lg:flex-row lg:items-baseline lg:justify-between lg:gap-2">
        <span className="font-display text-[clamp(12.5px,3.7vw,15px)]/[1.2] whitespace-nowrap md:text-[17px]/[1.2]">{many}</span>
        <span className="text-[14px]/[1.2] font-extrabold whitespace-nowrap tabular-nums md:text-[16px]/[1.2]">{currency && giftPriceFrom(kind, currency)}</span>
      </span>
    </Link>
  );
}

type CardsProps = { kinds: readonly GiftKind[]; currency?: Currency; eager?: boolean };

function Cards({ kinds, currency, eager }: CardsProps) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
      {kinds.map((kind, i) => <li key={kind.id}><Card kind={kind} currency={currency} eager={eager && i < 4} /></li>)}
    </ul>
  );
}

function CardsHere({ guess, eager }: GiftCardsProps) {
  const country = useCountry(use(guess));
  return <Cards kinds={giftsFor(country)} currency={currencyOf(country)} eager={eager} />;
}

/** Every gift that is sent to the visitor's country. Prices wait until that country is known. `eager` at the top of a page. */
export default function GiftCards(props: GiftCardsProps) {
  return <Suspense fallback={<Cards kinds={giftsFor(null)} eager={props.eager} />}><CardsHere {...props} /></Suspense>;
}
