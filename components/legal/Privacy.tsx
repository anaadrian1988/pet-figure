import { LEGAL } from "@/lib/legal";

export default function Privacy({ retentionDays }: { retentionDays: number }) {
  return (
    <>
      <h1>Privacy policy</h1>
      <p>
        This policy explains what information Unboxd collects, why, and how long we keep it. The controller of your data is{" "}
        {LEGAL.companyName}, {LEGAL.address} (&quot;we&quot;). Questions or requests: {LEGAL.email}.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your photo</strong> of a pet or a person. Your browser checks whether it shows a pet or a person, on your own
          device, and crops it to the frame you choose. The photo is then sent to our image partner to create your design. We
          don&apos;t store the photo ourselves; we store only the design that is made from it. We never use it to work out who
          someone is.
        </li>
        <li>
          <strong>What you fill in:</strong> the name and age you give, who is in the photo and the theme you picked. The name and
          age can appear on the design.
        </li>
        <li>
          <strong>What you tell &quot;Make it for me&quot;:</strong> the words you type there and the name on your gift are sent
          to our text partner, which turns them into designs. Your photo is not sent with them, and we don&apos;t store the words.
        </li>
        <li>
          <strong>Your designs:</strong> the watermarked preview and the digital download.
        </li>
        <li>
          <strong>Your IP address,</strong> used only to limit free previews and stop abuse. We keep it for about a day in our
          rate-limit counter; in our database we keep only a one-way scrambled (hashed) version.
        </li>
        <li>
          <strong>When you buy:</strong> your email address, which Stripe passes to us after payment so we can send you your
          order. Your card details go to Stripe only; we never see them.
        </li>
        <li>
          <strong>When you order a printed product:</strong> your name, delivery address and any contact details needed to deliver
          it.
        </li>
        <li>
          <strong>Visit statistics:</strong> page views counted by Vercel Web Analytics, which doesn&apos;t use cookies and
          doesn&apos;t identify you.
        </li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To create your design and deliver it when you buy it (to provide the service you asked for).</li>
        <li>To send you your order and its confirmation by email (to provide the service).</li>
        <li>To limit free previews and prevent abuse (our legitimate interest in keeping the service running).</li>
        <li>To keep records of sales as required by tax and accounting law (legal obligation).</li>
      </ul>
      <p>We don&apos;t sell your data, we don&apos;t use it for advertising, and we don&apos;t send marketing emails.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Designs that are not bought are deleted automatically after {retentionDays} days.</li>
        <li>
          Designs you bought are kept so you can download them again from their page. Ask us any time and we&apos;ll delete
          yours.
        </li>
        <li>Payment records are kept for as long as accounting law requires (in Romania, generally 5 to 10 years).</li>
      </ul>

      <h2>Who helps us run Unboxd</h2>
      <p>We use these service providers, who process data only on our behalf:</p>
      <ul>
        <li>Vercel (website hosting and visit statistics)</li>
        <li>Supabase (database and image storage, in the EU)</li>
        <li>fal.ai (creates the design from your photo)</li>
        <li>Anthropic (turns your words into designs with &quot;Make it for me&quot;)</li>
        <li>Stripe (payments)</li>
        <li>Resend (sending emails)</li>
        <li>Upstash (rate-limit counters)</li>
        <li>Our printing and delivery partners, for printed products only (your design, name and delivery address)</li>
      </ul>
      <p>
        Some of them are based in the United States. Where data leaves the EU, it is protected by the EU-US Data Privacy Framework
        or the European Commission&apos;s standard contractual clauses.
      </p>

      <h2>Your design&apos;s page</h2>
      <p>
        Each design has its own page with a long, random link. Anyone you share that link with can see the preview and, once the
        design is bought, the full-quality version, which they can also download. Designs you made are also remembered in your own
        browser so you can find them again; that list stays on your device and you can remove designs from it any time.
      </p>

      <h2>Cookies</h2>
      <p>
        Unboxd itself doesn&apos;t set tracking or advertising cookies. When you pay, Stripe&apos;s checkout page uses its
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
      <p>
        Unboxd is not meant to be used by children under 16, and purchases must be made by an adult. A
        photo of a child can be used by their parent or guardian, or with their permission.
      </p>
    </>
  );
}
