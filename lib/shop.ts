/**
 * The products visitors choose from (see docs/unboxd-plan.md). Each has its own themes, and the photo
 * check finds out who is in the picture (lib/subject.ts), so there is no split by pets or people.
 * This list drives the home page, the top bar and the footer.
 */
export type ShopProduct = {
  /** Stable ID, also the card's anchor on the home page. Never rename an existing one. */
  id: "action-figure" | "portrait" | "storybook";
  label: string;
  blurb: string;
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
    tint: "bg-toy-lavender",
    href: "/portrait",
  },
  {
    id: "storybook",
    label: "Storybook",
    blurb: "An adventure with you as the hero, page after page.",
    tint: "bg-toy-mint",
    href: "/storybook",
  },
  {
    id: "action-figure",
    label: "Action figure",
    blurb: "Boxed like a retro toy, with a name, age and accessories.",
    tint: "bg-toy-sky",
    href: "/action-figure",
  },
];

/** The gifts that start with the product (lib/gifts.ts), beside the products above. */
export const GIFTS_LINK = { label: "Photo gifts", href: "/gifts", blurb: "Mugs, glasses, T-shirts, hoodies, pillows, blankets, pet bowls" };

/** Where a product's links go: its own page, or its card on the home page. */
export const productHref = (p: ShopProduct) => p.href ?? `/#${p.id}`;

const [first, ...others] = SHOP_PRODUCTS.map((product) => ({ label: product.label, href: productHref(product) }));
/** What we lead with, for the top bar: Portrait, then the photo gifts. */
export const MAIN_LINKS = [first, { label: GIFTS_LINK.label, href: GIFTS_LINK.href }];
/** Everything we make, for the footer. */
export const SHOP_LINKS = [...MAIN_LINKS, ...others];
