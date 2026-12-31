"use client";

import { Suspense, use } from "react";
import Faq from "@/components/Faq";
import { currencyOf, formatPrice } from "@/lib/money";
import { deliveryFee, freeDeliveryFrom } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";

/** Friendly, and exact about orders, photos and refunds: these must match components/legal and lib/delivery.ts. */
const questions = (keptDays: number, delivery?: string) => [
  {
    q: "Who can be in the picture?",
    a: "Pets, people, or both. Just you, you and the dog, or the whole family together.",
  },
  {
    q: "What kind of photo works best?",
    a: "A clear phone photo in good light, close enough to see the whole face. Daylight by a window works really well.",
  },
  {
    q: "Is the preview really free?",
    a: "Yes, and there's no sign-up and no card. You only pay when you want to keep it or have it printed.",
  },
  {
    q: "Can I add a name or a message?",
    a: "Yes. Add a name, a few words or your own handwriting to your gift, and choose the colours. You see it on the gift as you go, so there are no surprises.",
  },
  {
    q: "How long does delivery take?",
    a: `Downloads are ready as soon as you pay, and we email you a copy too. Printed gifts are made just for you and usually arrive in one to two weeks.${delivery ? ` Delivery is ${delivery}.` : ""}`,
  },
  {
    q: "What happens to my photo?",
    a: `We use it to make your design with AI, and we don't keep it. Designs you don't buy are deleted after ${keptDays} days, and we never sell your data.`,
  },
  {
    q: "What if I don't love it?",
    a: "Then you don't pay. You see it first, and you can try another photo or style for free. And if your order arrives damaged or something's wrong with it, tell us within 14 days and we'll send you a new one or give you your money back.",
  },
];

type Props = { guess: Promise<string | null>; keptDays: number };

function FaqHere({ guess, keptDays }: Props) {
  const currency = currencyOf(useCountry(use(guess)));
  return <Faq columns items={questions(keptDays, `${formatPrice(deliveryFee(0, currency), currency, true)} per order, free from ${freeDeliveryFrom(currency)}`)} />;
}

/** The homepage's questions, with the delivery price of the visitor's country. */
export default function HomeFaq(props: Props) {
  return <Suspense fallback={<Faq columns items={questions(props.keptDays)} />}><FaqHere {...props} /></Suspense>;
}
