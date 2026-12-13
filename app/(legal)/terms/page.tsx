import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL } from "@/lib/legal";
import { PRICE_LABEL } from "@/lib/price";

export const metadata: Metadata = { title: "Terms · PetFigure" };

export default function TermsPage() {
  return (
    <>
      <h1>Terms of service</h1>
      <p>
        These terms apply when you use PetFigure (this website) and when you buy a figure. PetFigure is run by{" "}
        {LEGAL.companyName}, {LEGAL.address}, trade register no. {LEGAL.registrationNumber}, tax ID {LEGAL.taxId} (&quot;we&quot;,
        &quot;us&quot;). You can reach us at {LEGAL.email}.
      </p>

      <h2>What we offer</h2>
      <p>
        You upload a photo of your pet and choose an accessory pack. We create a digital image of your pet as a toy action
        figure. The preview is free and carries a watermark. You can then buy the full-quality version (a PNG file, 896×1152
        pixels, no watermark) for {PRICE_LABEL}, a one-time payment. This is a digital product only: nothing is shipped.
      </p>
      <p>
        The figures are made by an AI image model, so every result is unique and may not look exactly like your pet. Look at the
        free preview before you buy: the digital download is the same image, in full quality and without the watermark.
      </p>

      <h2>Your photo</h2>
      <ul>
        <li>Only upload photos you took yourself or have the right to use.</li>
        <li>
          Don&apos;t upload photos of people, or anything illegal, hateful or sexual. We may refuse or delete such content.
        </li>
        <li>
          You keep all rights to your photo. You allow us to use it only to create your figure. See the{" "}
          <Link href="/privacy">privacy policy</Link> for how long we keep things.
        </li>
      </ul>

      <h2>Using your figure</h2>
      <p>
        Once you buy a figure, you can use it for personal purposes: print it, frame it, put it on a mug or a gift, and share it
        online. Please don&apos;t resell the image itself or use it to make products for sale.
      </p>

      <h2>Price and payment</h2>
      <p>
        The price is shown before you pay. Payments are handled by Stripe; we never see your card details. If you pay in a
        different currency, Stripe shows the converted amount before you confirm. After payment, your figure is unlocked on its
        page and also sent to the email address you gave at checkout.
      </p>

      <h2>Cancellation and refunds</h2>
      <p>
        Your figure is delivered instantly once you pay. If you live in the EU, the EEA or the UK, this means the usual 14-day
        cancellation period ends once your figure is unlocked, as shown before checkout. If something goes wrong with your file,
        see our <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>Free previews</h2>
      <p>
        To keep the service running for everyone, the number of free previews per visitor and per day is limited. We may change
        the packs, the limits or the price at any time; a price change never affects an order you have already paid.
      </p>

      <h2>Availability and liability</h2>
      <p>
        We do our best to keep PetFigure running, but we can&apos;t promise it will always be available or free of errors. Our
        total liability for any purchase is limited to the amount you paid for it. Nothing in these terms limits your rights as
        a consumer under the law of the country where you live.
      </p>

      <h2>Complaints and applicable law</h2>
      <p>
        If you have a problem, write to us at {LEGAL.email} and we&apos;ll reply within 14 days. These terms are governed by
        Romanian law, without taking away the protection given by the law of your country of residence. If you live in Romania,
        you can also contact the National Authority for Consumer Protection (ANPC), including its alternative dispute
        resolution service:{" "}
        <a href="https://www.anpc.ro/sal" target="_blank" rel="noopener noreferrer">
          anpc.ro/sal
        </a>
        .
      </p>
    </>
  );
}
