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

export const isReturn = () => "returned" in document.documentElement.dataset;
