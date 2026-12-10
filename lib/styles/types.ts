import type { Subject } from "@/lib/subject";

/** Who a style (and later a page) is made for. */
export type Recipient = "pet" | "person" | "couple" | "kid" | "family";

/**
 * The kind of image a style produces. Products list which kinds they accept, so a new style
 * automatically shows up on the products that can use it.
 * - card: a finished boxed card (the action figure)
 * - full: a full-bleed artwork (posters, canvas)
 * - cutout: the subject on a transparent background (stickers, keychains, tees)
 * - pattern: a seamless repeating tile (all-over prints)
 */
export type ImageKind = "card" | "full" | "cutout" | "pattern";

/**
 * How a style or product is previewed before purchase (the same levels for every product):
 * 0 template: ready-made examples, the visitor's name/text placed on top with sharp ($0);
 * 1 personal: ONE watermarked image from the visitor's photo, through the guard's free budget;
 * 2 mockup: a level 0/1 image placed on product photos with sharp ($0, no AI);
 * 3 after payment: anything costlier (upscaling, extra images, pages, video, 3D) runs only
 *   after a confirmed payment, once per order. Video is ALWAYS level 3, never a free preview.
 * One personal image per free try is reused on every product; never one generation per product.
 */
export type PreviewLevel = 0 | 1 | 2 | 3;

/** Fields the generator form asks for. */
export type StyleInput = "photo" | "name" | "age";

/** One choice within a style, e.g. an accessory pack of the pet figure. */
export type StyleOption = {
  /** Stable ID, stored with each design. Never rename an existing one. */
  id: string;
  label: string;
  emoji: string;
  /** Short line shown on the finished image (the card's starburst). */
  tagline: string;
  /** Occasion this option is for (lib/occasions.ts id). It sets texts on the product, e.g. "BIRTHDAY EDITION".
   * Every style tags its own themes this way; there is no separate occasion step. */
  occasion?: string;
};

/** A group of options shown as a tab in the picker. */
export type OptionGroup = { id: string; label: string };

/** An art style: what the visitor gives us, how we prompt the model, and what comes out. */
export type Style<O extends StyleOption = StyleOption> = {
  /** Stable ID, stored with each design. Never rename an existing one. */
  id: string;
  label: string;
  recipients: Recipient[];
  inputs: StyleInput[];
  produces: ImageKind;
  previewLevel: PreviewLevel;
  /** Estimated cost of one generation in cents (round up). Counted against the guard's budget. */
  costCents: number;
  /** Free tries one preview uses (out of the visitor's daily free tries, shared by all features). */
  freeTries: number;
  /** fal model and output size. */
  model: string;
  imageSize: { width: number; height: number };
  options: readonly O[];
  optionGroups: readonly OptionGroup[];
  getOption(id: string): O | undefined;
  /** Every prompt is built for who is in the photo (lib/subject.ts), whatever the theme. */
  buildPrompt(option: O, subject: Subject): string;
};
