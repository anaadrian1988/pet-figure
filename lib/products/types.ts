import type { ImageKind, StyleOption } from "@/lib/styles";

/** A file we store: the bytes plus how to save and serve them. */
export type PreparedFile = { data: Buffer; contentType: string; ext: string };

/** What a product needs to turn a generated artwork into its sellable files. */
export type PrepareInput = {
  /** The plain image from the model, before any product layout. */
  art: Buffer;
  /** The name the visitor typed (the pet's name). */
  name: string;
  option: StyleOption;
  ageLabel: string;
};

export type Price = {
  /** Smallest currency unit (cents). */
  amount: number;
  /** Lower-case ISO code, as Stripe expects. */
  currency: string;
  /** Human-readable, e.g. "$4.99". */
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
  price: Price;
  /** Builds the clean file the buyer gets and the watermarked preview shown before buying. */
  prepare(input: PrepareInput): Promise<{ full: PreparedFile; preview: PreparedFile }>;
  /** Line shown in Stripe Checkout. */
  checkout(name: string): { name: string; description: string };
};
