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
  /** fal model and output size. */
  model: string;
  imageSize: { width: number; height: number };
  options: readonly O[];
  optionGroups: readonly OptionGroup[];
  getOption(id: string): O | undefined;
  buildPrompt(option: O): string;
};
