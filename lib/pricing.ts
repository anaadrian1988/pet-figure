import "server-only";
import type { FigureFormat } from "./shop";
import { formatPrice, PRICE_LABEL } from "./price";

// The print price includes the same figure PNG. Shipping is separate.
// Physical checkout will unlock that PNG only once the order is paid.
const printBundle = { includesFreeDownload: true, detail: "Free digital download included" } as const;

// Show the approved target in design reviews until paid upscaling is verified.
const downloadDetail = process.env.NODE_ENV === "development"
  ? "High-resolution PNG · 1792 × 2304 px · No watermark"
  : "PNG · 896 × 1152 px · No watermark";

export const figureProducts = {
  Digital: { name: "Digital download", price: PRICE_LABEL, detail: downloadDetail, includesFreeDownload: false },
  Sticker: { name: "Sticker", price: formatPrice(399), ...printBundle },
  Card: { name: "Greeting card", price: formatPrice(499), ...printBundle },
} satisfies Record<FigureFormat, { name: string; price: string; detail: string; includesFreeDownload: boolean }>;
