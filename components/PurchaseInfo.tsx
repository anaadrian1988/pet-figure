import Link from "next/link";
import { LEGAL } from "@/lib/legal";

/** Keep seller details beside the offer. A policy opens on top of it (LegalWindow). `quiet` suits the offer beside a preview. */
export default function PurchaseInfo({ quiet = false }: { quiet?: boolean }) {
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
      <nav aria-label="Purchase information" className={`flex flex-wrap justify-center gap-x-4 ${quiet ? "md:justify-start" : ""}`}>
        {[
          ["Seller & contact", "/contact"],
          ["Terms", "/terms"],
          ["Privacy", "/privacy"],
          ["Refunds", "/refunds"],
        ].map(([label, href]) => (
          <Link key={href} href={href}
            className={`inline-flex min-h-11 items-center underline underline-offset-4 ${quiet ? "font-medium decoration-[#14141445] hover:decoration-current" : ""}`}>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
