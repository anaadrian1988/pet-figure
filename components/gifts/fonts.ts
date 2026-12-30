import { Caveat, Playfair_Display } from "next/font/google";
import type { FontId } from "@/lib/giftDesign";

/** For words on a gift. The accents of every country we deliver to are in them. */
export const handwriting = Caveat({ weight: "700", subsets: ["latin", "latin-ext"], preload: false });
const classic = Playfair_Display({ weight: "800", subsets: ["latin", "latin-ext"], preload: false });

/** As a canvas wants it, without the size. The other two are the site's own, from app/layout.tsx. */
export function fontOf(font: FontId): readonly [weight: number, family: string] {
  const site = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name) || "sans-serif";
  switch (font) {
    case "hand": return [700, handwriting.style.fontFamily];
    case "classic": return [800, classic.style.fontFamily];
    case "toy": return [400, site("--font-bungee")];
    case "clean": return [800, site("--font-jakarta")];
  }
}
