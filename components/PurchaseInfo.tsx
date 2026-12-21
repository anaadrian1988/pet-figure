import { LEGAL } from "@/lib/legal";

/** Keep seller details beside the offer. Opening a policy must not discard the preview. */
export default function PurchaseInfo() {
  const details = [
    LEGAL.companyName,
    LEGAL.address,
    LEGAL.registrationNumber.startsWith("[") ? "" : `Trade register no. ${LEGAL.registrationNumber}`,
    LEGAL.taxId.startsWith("[") ? "" : `CUI ${LEGAL.taxId}`,
    LEGAL.email,
  ].filter((value) => value && !value.startsWith("["));

  return (
    <div className="mt-2 text-center text-xs font-semibold text-ink/70">
      {details.length > 0 && <div className="text-balance leading-relaxed">{details.join(" · ")}</div>}
      <nav aria-label="Purchase information" className="flex flex-wrap justify-center gap-x-4">
        {[
          ["Seller & contact", "/contact"],
          ["Terms", "/terms"],
          ["Privacy", "/privacy"],
          ["Refunds", "/refunds"],
        ].map(([label, href]) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-4">
            {label}<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
