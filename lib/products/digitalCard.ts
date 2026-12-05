import "server-only";
import { CARD_HEIGHT, CARD_WIDTH, composeCard } from "@/lib/composeCard";
import { PRICE_AMOUNT, PRICE_CURRENCY, PRICE_LABEL } from "@/lib/price";
import type { Product } from "./types";

/** Today's product: the boxed figure card as an HD PNG download. */
export const digitalCard: Product = {
  id: "digital-card",
  label: "HD figure (PNG)",
  kind: "digital",
  accepts: ["card"],
  // The card layout is drawn with sharp on the style's image: no extra API cost.
  previewLevel: 2,
  afterPaymentCostCents: 0,
  price: { amount: PRICE_AMOUNT, currency: PRICE_CURRENCY, label: PRICE_LABEL },

  async prepare({ art, name, option, ageLabel }) {
    const cardOpts = { petName: name, tagline: option.tagline, ageLabel };
    const [full, preview] = await Promise.all([
      composeCard(art, { ...cardOpts, format: "png" }),
      composeCard(art, { ...cardOpts, watermark: true, format: "webp" }),
    ]);
    return {
      full: { data: full, contentType: "image/png", ext: "png" },
      preview: { data: preview, contentType: "image/webp", ext: "webp" },
    };
  },

  checkout(name) {
    return {
      name: `${name} Action Figure (HD)`,
      description: `Full-resolution ${CARD_WIDTH}×${CARD_HEIGHT} PNG, no watermark`,
    };
  },
};
