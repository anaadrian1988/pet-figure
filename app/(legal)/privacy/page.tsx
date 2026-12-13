import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";

export const metadata: Metadata = { title: "Privacy · PetFigure" };

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy policy</h1>
      <p>
        This policy explains what information PetFigure collects, why, and how long we keep it. The controller of your data is{" "}
        {LEGAL.companyName}, {LEGAL.address} (&quot;we&quot;). Questions or requests: {LEGAL.email}.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your pet photo.</strong> Your browser crops it to the frame you choose, then it is sent to our image partner to
          create your figure. We don&apos;t store the photo itself; we store only the figure that is made from it.
        </li>
        <li>
          <strong>What you type in the form:</strong> your pet&apos;s name, age and the pack you picked. These appear on the
          figure.
        </li>
        <li>
          <strong>Your figures:</strong> the watermarked preview and the digital download.
        </li>
        <li>
          <strong>Your IP address,</strong> used only to limit free previews and stop abuse. We keep it for about a day in our
          rate-limit counter; in our database we keep only a one-way scrambled (hashed) version.
        </li>
        <li>
          <strong>When you buy:</strong> your email address, which Stripe passes to us after payment so we can send you your
          figure. Your card details go to Stripe only; we never see them.
        </li>
        <li>
          <strong>Visit statistics:</strong> page views counted by Vercel Web Analytics, which doesn&apos;t use cookies and
          doesn&apos;t identify you.
        </li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To create your figure and deliver it when you buy it (to provide the service you asked for).</li>
        <li>To send you your figure and order confirmation by email (to provide the service).</li>
        <li>To limit free previews and prevent abuse (our legitimate interest in keeping the service running).</li>
        <li>To keep records of sales as required by tax and accounting law (legal obligation).</li>
      </ul>
      <p>We don&apos;t sell your data, we don&apos;t use it for advertising, and we don&apos;t send marketing emails.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Figures that are not bought are deleted automatically after {UNPAID_RETENTION_DAYS} days.</li>
        <li>
          Figures you bought are kept so you can download them again from their page. Ask us any time and we&apos;ll delete
          yours.
        </li>
        <li>Payment records are kept for as long as accounting law requires (in Romania, generally 5 to 10 years).</li>
      </ul>

      <h2>Who helps us run PetFigure</h2>
      <p>We use these service providers, who process data only on our behalf:</p>
      <ul>
        <li>Vercel (website hosting and visit statistics)</li>
        <li>Supabase (database and image storage, in the EU)</li>
        <li>fal.ai (creates the figure from your photo)</li>
        <li>Stripe (payments)</li>
        <li>Resend (sending emails)</li>
        <li>Upstash (rate-limit counters)</li>
      </ul>
      <p>
        Some of them are based in the United States. Where data leaves the EU, it is protected by the EU-US Data Privacy Framework
        or the European Commission&apos;s standard contractual clauses.
      </p>

      <h2>Your figure&apos;s page</h2>
      <p>
        Each figure has its own page with a long, random link. Anyone you share that link with can see the preview (the digital
        download stays locked until it is bought). Figures you made are also remembered in your own browser so you can find them again;
        that list stays on your device and you can remove figures from it any time.
      </p>

      <h2>Cookies</h2>
      <p>
        PetFigure itself doesn&apos;t set tracking or advertising cookies. When you pay, Stripe&apos;s checkout page uses its
        own cookies to process the payment and prevent fraud.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask us to see, correct, delete or export your data, or object to how we use it. Write to {LEGAL.email}; we reply
        within one month. You can also complain to the Romanian data protection authority (ANSPDCP,{" "}
        <a href="https://www.dataprotection.ro" target="_blank" rel="noopener noreferrer">
          dataprotection.ro
        </a>
        ) or to the authority in your own country.
      </p>

      <h2>Children</h2>
      <p>PetFigure is not meant for children under 16. Purchases must be made by an adult.</p>
    </>
  );
}
