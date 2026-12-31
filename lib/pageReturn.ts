import { pageKey } from "./backTo";

/**
 * Coming back to a page (Back, forward, or an X) shows it as the visitor left it. Next draws it again from its top and
 * then the browser puts it at the old place, so for that moment nothing glides, slides in or fades up.
 */
const RETURN_MS = 400;
let timer = 0;

export function markReturn() {
  document.documentElement.dataset.returned = "";
  // The homepage's entrance would play again as well (hero-rise in globals.css).
  document.getAnimations().forEach((item) => { if (item instanceof CSSAnimation && item.animationName === "hero-rise") item.finish(); });
  clearTimeout(timer);
  timer = window.setTimeout(() => { delete document.documentElement.dataset.returned; }, RETURN_MS);
}

/** How far down the visitor was, for each step in the browser's history and, for a browser that can't tell those apart, each page. */
const places = new Map<string, number>();

export function keepPlace(pathname: string) {
  for (const key of [pageKey(), pathname]) if (key) places.set(key, window.scrollY);
}

/**
 * Puts the page at the visitor's place before it is first drawn. The browser does this too, but Safari only does it a few
 * frames later: the page showed from its top, without its bar and button, and then jumped.
 */
export function returnToPlace(pathname: string) {
  const top = places.get(pageKey() ?? pathname) ?? places.get(pathname);
  if (top !== undefined) window.scrollTo({ top, behavior: "instant" });
}

export const isReturn = () => "returned" in document.documentElement.dataset;
