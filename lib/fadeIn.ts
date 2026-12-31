// Published guidance: fade 0 to 100% (browser view transitions, Atlassian), 200-300ms and ease-out (Nielsen Norman).
const ENTRANCE_MS = 300;

let timer = 0;

/**
 * For a moment Safari on iPhone thinks a page opened from a link is still scrolled as far as the last one, and leaves out
 * the rows on it that can be swiped: they blinked away during the fade. With `data-arriving` such a row can hold still
 * until the page is there (`swipeRow`), and is drawn as part of the page.
 */
export function markArrival() {
  document.documentElement.dataset.arriving = "";
  clearTimeout(timer);
  timer = window.setTimeout(() => { delete document.documentElement.dataset.arriving; }, ENTRANCE_MS);
}

/** The site's arrival fade: homepage sections opened from another page, and every page opened from a link. */
export function fadeIn(element: Element | null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ENTRANCE_MS, easing: "ease-out" });
}
