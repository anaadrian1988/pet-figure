import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Refunds · PetFigure" };

export default function RefundsPage() {
  return (
    <>
      <h1>Refund policy</h1>
      <p>
        You can see a free preview of your figure before you buy, so you know exactly what you&apos;re getting: the HD version
        is the same image, in full quality and without the watermark.
      </p>

      <h2>When we refund</h2>
      <p>Write to us within 14 days of your purchase and we&apos;ll fix it or refund you in full if:</p>
      <ul>
        <li>you paid but your figure didn&apos;t unlock, and you didn&apos;t get it by email;</li>
        <li>the HD file is broken or won&apos;t open;</li>
        <li>the HD file is different from the preview you saw;</li>
        <li>you were charged more than once for the same figure.</li>
      </ul>

      <h2>When we don&apos;t</h2>
      <p>
        Because your figure is delivered instantly, we don&apos;t offer refunds if you simply change your mind after buying. For
        buyers in the EU, the EEA and the UK, the 14-day cancellation period ends once your figure is unlocked, as shown before
        checkout. This doesn&apos;t affect your legal rights if the file is faulty.
      </p>

      <h2>How to ask</h2>
      <p>
        Email {LEGAL.email} with the email address you used at checkout and the link to your figure&apos;s page. We reply within
        14 days. Refunds go back to the card or payment method you used, and your bank usually shows them within 5 to 10 days.
      </p>
    </>
  );
}
