import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL } from "@/lib/legal";
import { formatPrice } from "@/lib/money";
import { PRICES } from "@/lib/prices";

export const metadata: Metadata = { title: "Terms · Unboxd" };

export default function TermsPage() {
  const { digital } = PRICES;
  return (
    <>
      <h1>Terms of service</h1>
      <p>
        These terms apply when you use Unboxd (this website) and when you buy something from us. Unboxd is run by{" "}
        {LEGAL.companyName}, {LEGAL.address}, trade register no. {LEGAL.registrationNumber}, tax ID {LEGAL.taxId} (&quot;we&quot;,
        &quot;us&quot;). You can reach us at {LEGAL.email}.
      </p>

      <h2>What we offer</h2>
      <p>
        Unboxd makes personalised gifts from your photos of pets and people: portraits, storybooks and action figures. You
        upload a photo, choose a theme, and we create a design from it. The preview is free and carries a watermark. If you love
        it, you can buy the design as a digital download or printed on a product. The page shows what each design is available
        as.
      </p>
      <p>
        An action figure is a picture of a toy in its box, not a physical toy. Its digital download is a PNG file of 896×1152
        pixels without a watermark and costs {formatPrice(digital.usd, "usd")}, {formatPrice(digital.eur, "eur")}, {formatPrice(digital.gbp, "gbp")},{" "}
        {formatPrice(digital.cad, "cad")} or {formatPrice(digital.ron, "ron")}, depending on your country. It is a one-time payment.
      </p>
      <p>
        Designs are made by an AI image model, so every result is unique and may not look exactly like the pet or person in your
        photo. Look at the free preview before you buy: the digital download is the same image, in full quality and without the
        watermark. Colours in print can look slightly different from your screen.
      </p>

      <h2>Your photo</h2>
      <ul>
        <li>Only upload photos you took yourself or have the right to use.</li>
        <li>
          If other people are in the photo, make sure they are happy for you to use it. For a child, you need to be the parent or
          guardian, or have their permission.
        </li>
        <li>
          Don&apos;t upload anything illegal, hateful or sexual, or use a photo to mock, harass or impersonate someone. We may
          refuse or delete such content.
        </li>
        <li>
          You keep all rights to your photo. You allow us to use it only to create your design. See the{" "}
          <Link href="/privacy">privacy policy</Link> for how long we keep things.
        </li>
      </ul>

      <h2>Using your design</h2>
      <p>
        Once you buy a design, you can use it for personal purposes: print it, frame it, give it as a gift, and share it online. Please don&apos;t resell the image itself or use it to make products for sale.
      </p>

      <h2>Price and payment</h2>
      <p>
        The price is shown before you pay. Payments are handled by Stripe; we never see your card details. If you pay in a
        different currency, Stripe shows the converted amount before you confirm.
      </p>

      <h2>Delivery</h2>
      <p>
        Digital downloads are unlocked on their page as soon as you pay, and we also send them to the email address you gave at
        checkout. Printed products are made to order and sent to the address you give us. You see the delivery cost and the
        expected delivery time before you pay.
      </p>

      <h2>Cancellation and refunds</h2>
      <p>
        Digital downloads are delivered instantly once you pay. If you live in the EU, the EEA or the UK, this means the usual
        14-day cancellation period ends once your design is unlocked, as shown before checkout. Printed products are made
        specially for you from your photo, so the 14-day cancellation period doesn&apos;t apply to them. If something is wrong
        with your order, see our <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>Free previews</h2>
      <p>
        To keep the service running for everyone, the number of free previews per visitor and per day is limited. We may change
        the themes, the products, the limits or the prices at any time; a price change never affects an order you have already paid.
      </p>

      <h2>Availability and liability</h2>
      <p>
        We do our best to keep Unboxd running, but we can&apos;t promise it will always be available or free of errors. Our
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
