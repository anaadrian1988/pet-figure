import type { Occasion } from "@/lib/occasions";
import type { ImageKind, PreviewLevel, StyleOption } from "@/lib/styles";

/** A file we store: the bytes plus how to save and serve them. */
export type PreparedFile = { data: Buffer; contentType: string; ext: string };

/** What a product needs to turn a generated artwork into its sellable files. */
export type PrepareInput = {
  /** The plain image from the model, before any product layout. */
  art: Buffer;
  /** The name on the box: the one the visitor typed, or the pack's name (lib/presets figureName). */
  name: string;
  option: StyleOption;
  /** The age on the box; empty for no age badge. */
  ageLabel: string;
  /** Optional occasion; changes texts on the product (e.g. "BIRTHDAY EDITION"). */
  occasion?: Occasion;
};

export type Price = {
  /** Smallest currency unit (cents). */
  amount: number;
  /** Lower-case ISO code, as Stripe expects. */
  currency: string;
  /** Human-readable, e.g. "$2.99". */
  label: string;
};

/** Something we sell: a digital file now, printed items later. */
export type Product = {
  /** Stable ID. Never rename an existing one. */
  id: string;
  label: string;
  kind: "digital" | "printed";
  /** Image kinds this product can be made from. */
  accepts: readonly ImageKind[];
  /** How the product is shown before purchase (see PreviewLevel); 0 or 2 cost nothing. */
  previewLevel: PreviewLevel;
  /** Estimated paid-API cost in cents to make the product after payment (0 if sharp only). */
  afterPaymentCostCents: number;
  price: Price;
  /** Builds the clean file the buyer gets and the watermarked preview shown before buying. */
  prepare(input: PrepareInput): Promise<{ full: PreparedFile; preview: PreparedFile }>;
  /** Line shown in Stripe Checkout. */
  checkout(name: string): { name: string; description: string };
};
