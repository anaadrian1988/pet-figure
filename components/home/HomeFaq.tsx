"use client";

import { Suspense, use } from "react";
import Faq from "@/components/Faq";
import { giftsFor } from "@/lib/gifts";
import { currencyOf } from "@/lib/money";
import { deliveryText, freeDeliveryFrom } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";

type Kinds = ReturnType<typeof giftsFor>;

/** "mugs, glasses and T-shirts". The hyphen in T-shirts never ends a line. */
function listOf(kinds: Kinds) {
  const names = kinds.map(({ many }) => (/^[A-Z]-/.test(many) ? many.replace("-", "\u2011") : many.toLowerCase()));
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** Light where nothing is at stake; plain and exact about orders, photos and refunds (see app/(legal)). */
const questions = (kinds: Kinds, keptDays: number, delivery?: string) => [
  {
    q: "Who can be in the picture?",
    a: "Pets, people, or the whole family together. Action figures are one to a box, so nobody has to share.",
  },
  {
    q: "What kind of photo works best?",
    a: "Bright, close and in focus, with the whole face showing. A phone photo is perfect. The back of a head, less so.",
  },
  {
    q: "Is the preview really free?",
    a: "Really. It takes about 30 seconds, with no sign-up and no card, and you only pay if you love one.",
  },
  {
    q: "What can I put my photo on?",
    a: `Portraits come as a download, a framed print, a wall tile or a card. Your photo also goes on ${listOf(kinds)}.`,
  },
  {
    q: "Can I add a name or a message?",
    a: "Yes. Add a name or a few words to your gift, pick the colours, and see it all before you pay.",
  },
  {
    q: "How do I get my order?",
    a: `Downloads are ready as soon as you pay, and we email you a copy. Printed gifts are sent to your door${delivery ? `, with ${delivery}` : ""}.`,
  },
  {
    q: "What happens to my photo?",
    a: `We use it to make your design with AI, and we don't keep the photo. Designs you don't buy are deleted after ${keptDays} days. We never sell your data.`,
  },
  {
    q: "What if I don't love it?",
    a: "You see it before you pay, so you only buy what you love. If something's wrong with your order, tell us within 14 days and we'll fix it or refund you.",
  },
];

type Props = { guess: Promise<string | null>; keptDays: number };

function FaqHere({ guess, keptDays }: Props) {
  const country = useCountry(use(guess));
  const currency = currencyOf(country);
  return <Faq columns items={questions(giftsFor(country), keptDays, `${deliveryText(0, currency)} per order, free from ${freeDeliveryFrom(currency)}`)} />;
}

/** The homepage's questions, with the gifts and the delivery price of the visitor's country. */
export default function HomeFaq(props: Props) {
  return <Suspense fallback={<Faq columns items={questions(giftsFor(null), props.keptDays)} />}><FaqHere {...props} /></Suspense>;
}
