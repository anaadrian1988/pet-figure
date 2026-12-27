/**
 * The products visitors choose from (see docs/unboxd-plan.md). Each has its own themes, and the photo
 * check finds out who is in the picture (lib/subject.ts), so there is no split by pets or people.
 * This list drives the home page, the menu and the footer.
 */
export type ShopProduct = {
  /** Stable ID, also the card's anchor on the home page. Never rename an existing one. */
  id: "action-figure" | "portrait" | "storybook";
  label: string;
  blurb: string;
  /** What a finished design can be bought as. */
  makes: readonly string[];
  /** Shown behind the card's picture while it loads (a toy colour). */
  tint: string;
  /** The product's own page, once it exists. */
  href?: string;
};

export const FIGURE_FORMATS = ["Digital", "Sticker", "Card"] as const;
export type FigureFormat = (typeof FIGURE_FORMATS)[number];

/** The figure products that are printed and shipped. Digital is bought directly, without the cart. */
export type PrintFormat = Exclude<FigureFormat, "Digital">;
export const isPrintFormat = (value: unknown): value is PrintFormat => value === "Sticker" || value === "Card";

export const SHOP_PRODUCTS: readonly ShopProduct[] = [
  {
    id: "portrait",
    label: "Portrait",
    blurb: "Royal, superhero or cartoon. Solo, or with the whole family.",
    makes: ["Digital", "Wall print", "Mug", "T-shirt", "Hoodie", "Pillow", "Card"],
    tint: "bg-toy-lavender",
  },
  {
    id: "storybook",
    label: "Storybook",
    blurb: "An adventure with you as the hero, page after page.",
    makes: ["Digital book", "Printed book"],
    tint: "bg-toy-mint",
  },
  {
    id: "action-figure",
    label: "Action figure",
    blurb: "Boxed like a retro toy, with a name, age and accessories.",
    makes: FIGURE_FORMATS,
    tint: "bg-toy-sky",
    href: "/action-figure",
  },
];

/** Where a product's links go: its own page, or its card on the home page. */
export const productHref = (p: ShopProduct) => p.href ?? `/#${p.id}`;
