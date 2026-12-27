import "server-only";
import type { FigureFormat } from "./shop";

/**
 * Every price on the site, in one place. Amounts are in cents (299 = $2.99).
 * The digital download price is also the amount Stripe charges, and it feeds the terms page,
 * the daily email's revenue and the free-preview budget. To change a price, edit it here and deploy.
 */
export const PRICE_CURRENCY = "usd";

// Homepage mockup only. Never use a display placeholder as a checkout amount.
export const GIFT_PRICE_PLACEHOLDER = "$00";

export const PRICES_CENTS = {
  digital: 299,
  sticker: 399,
  card: 499,
} as const;

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: PRICE_CURRENCY.toUpperCase() });

/** Human-readable price, e.g. 299 → "$2.99". */
export function formatPrice(cents: number) {
  return currency.format(cents / 100);
}

/** The digital download (unlock) price: shown on the pages and charged by Stripe. */
export const PRICE_AMOUNT = PRICES_CENTS.digital;
export const PRICE_LABEL = formatPrice(PRICE_AMOUNT);

// The print price includes the same figure PNG. Shipping is separate.
// Physical checkout will unlock that PNG only once the order is paid.
const printBundle = { includesFreeDownload: true, detail: "Free digital download included" } as const;

// Show the approved target in design reviews until paid upscaling is verified.
const downloadDetail = process.env.NODE_ENV === "development"
  ? "High-resolution PNG · 1792 × 2304 px · No watermark"
  : "PNG · 896 × 1152 px · No watermark";

export const figureProducts = {
  Digital: { name: "Digital download", price: PRICE_LABEL, detail: downloadDetail, includesFreeDownload: false },
  Sticker: { name: "Sticker", price: formatPrice(PRICES_CENTS.sticker), ...printBundle },
  Card: { name: "Greeting card", price: formatPrice(PRICES_CENTS.card), ...printBundle },
} satisfies Record<FigureFormat, { name: string; price: string; detail: string; includesFreeDownload: boolean }>;
