/**
 * Business details shown on the legal pages (terms, privacy, refunds, contact).
 * Fill these in once the company is registered; the pages update everywhere.
 */
export const LEGAL = {
  companyName: "[COMPANY NAME] SRL",
  address: "[REGISTERED ADDRESS], Romania",
  registrationNumber: "[TRADE REGISTER NO.]",
  taxId: "[CUI]",
  email: "[CONTACT EMAIL]",
  lastUpdated: "13 December 2026",
};

/** The legal texts, shown as tabs on one page. */
export const LEGAL_PAGES = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Refunds", href: "/refunds" },
  { label: "Support", href: "/contact" },
] as const;

export type LegalPath = (typeof LEGAL_PAGES)[number]["href"];
