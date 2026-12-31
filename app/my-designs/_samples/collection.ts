import luna from "./luna.png";
import pip from "./pip.png";
import mochi from "./mochi.png";

// Sample designs, also shown on the live site for now. No generation IDs, storage, or orders.
export const samples = [
  { name: "Biscuit", product: "action-figure", src: "/home/product-action-figure.webp", paid: false },
  { name: "Leo & Scout", product: "portrait", src: "/home/product-portrait.webp", paid: true },
  { name: "Scout", product: "gifts", src: "/home/product-gifts.webp", paid: true },
  { name: "The Big Adventure", product: "storybook", src: "/home/product-storybook.webp", paid: false },
  { name: "Luna", preset: "wizard", src: luna.src, paid: false },
  { name: "Pip", preset: "pirate", src: pip.src, paid: true },
  { name: "Mochi", preset: "birthday", src: mochi.src, paid: false },
] as const;
export type Sample = (typeof samples)[number];
