"use client";

import { Suspense, use } from "react";
import Faq from "@/components/Faq";
import { currencyOf } from "@/lib/money";
import { deliveryText, freeDeliveryFrom } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";

/** Plain and exact about orders, photos and refunds (see components/legal). */
const questions = (keptDays: number, delivery?: string) => [
  {
    q: "Who can be in the picture?",
    a: "Pets, people, or the whole family together.",
  },
  {
    q: "What kind of photo works best?",
    a: "Bright, close and in focus, with the whole face showing. A phone photo is perfect.",
  },
  {
    q: "Is the preview really free?",
    a: "Yes. There's no sign-up and no card, and you only pay if you love it.",
  },
  {
    q: "Can I add a name or a message?",
    a: "Yes. Add a name or a few words to your gift, pick the colours, and see it all before you pay.",
  },
  {
    q: "How does delivery work?",
    a: `Downloads are ready as soon as you pay, and we email you a copy. Printed gifts are sent to your door${delivery ? `, with ${delivery}` : ""}.`,
  },
  {
    q: "What happens to my photo?",
    a: `We use it to make your design with AI, and we don't keep the photo. Designs you don't buy are deleted after ${keptDays} days. We never sell your data.`,
  },
  {
    q: "What if my order isn't right?",
    a: "Tell us within 14 days of getting it, and we'll fix it or refund you.",
  },
];

type Props = { guess: Promise<string | null>; keptDays: number };

function FaqHere({ guess, keptDays }: Props) {
  const currency = currencyOf(useCountry(use(guess)));
  return <Faq columns items={questions(keptDays, `${deliveryText(0, currency)} per order, free from ${freeDeliveryFrom(currency)}`)} />;
}

/** The homepage's questions, with the delivery price of the visitor's country. */
export default function HomeFaq(props: Props) {
  return <Suspense fallback={<Faq columns items={questions(props.keptDays)} />}><FaqHere {...props} /></Suspense>;
}
