"use client";

import { Suspense, use } from "react";
import { currencyOf } from "@/lib/money";
import { deliveryText, freeDeliveryFrom } from "@/lib/prices";
import { useCountry } from "@/lib/useCountry";

type Guess = Promise<string | null>;

function Rule({ guess }: { guess: Guess }) {
  const currency = currencyOf(useCountry(use(guess)));
  return <>{deliveryText(0, currency)} per order, free from {freeDeliveryFrom(currency)}</>;
}

/** What delivery costs, beside a list of prices. The line keeps its height while the country is on its way. */
export default function DeliveryRule({ guess, className }: { guess: Guess; className: string }) {
  return <p className={`min-h-[1lh] font-medium ${className}`}><Suspense><Rule guess={guess} /></Suspense></p>;
}
