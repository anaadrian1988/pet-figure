import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Refunds · Unboxd" };

export default function RefundsPage() {
  return (
    <>
      <h1>Refund policy</h1>
      <p>
        You see a free preview of your design before you buy, so you know what you&apos;re getting: the digital download is the
        same image, in full quality and without the watermark, and printed products are made from that image.
      </p>

      <h2>When we refund</h2>
      <p>Write to us within 14 days of getting your order and we&apos;ll fix it or refund you in full if:</p>
      <ul>
        <li>you paid but your design didn&apos;t unlock, and you didn&apos;t get it by email;</li>
        <li>the file is broken or won&apos;t open;</li>
        <li>the file is different from the preview you saw;</li>
        <li>your printed product arrives damaged, misprinted or not as ordered, or doesn&apos;t arrive at all;</li>
        <li>you were charged more than once for the same order.</li>
      </ul>
      <p>For a problem with a printed product, please send us a photo of it.</p>

      <h2>When we don&apos;t</h2>
      <p>
        Digital downloads are delivered instantly and printed products are made specially for you, so we don&apos;t offer refunds
        if you simply change your mind after buying. For buyers in the EU, the EEA and the UK, the 14-day cancellation period for
        a digital download ends once your design is unlocked, as shown before checkout, and it doesn&apos;t apply to products
        made to your personal design.
      </p>
      <p>
        This doesn&apos;t affect your legal rights if something is faulty, which can last longer than the 14 days above. In the
        EU, physical products have a legal guarantee of at least two years.
      </p>

      <h2>How to ask</h2>
      <p>
        Email {LEGAL.email} with the email address you used at checkout and the link to your design&apos;s page. We reply within
        14 days. Refunds go back to the card or payment method you used, and your bank usually shows them within 5 to 10 days.
      </p>
    </>
  );
}
