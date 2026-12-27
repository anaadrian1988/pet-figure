// Published guidance: fade 0 to 100% (browser view transitions, Atlassian), 200-300ms and ease-out (Nielsen Norman).
const ENTRANCE_MS = 300;

/** The site's arrival fade: homepage sections opened from another page, and every page opened from a link. */
export function fadeIn(element: Element | null) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ENTRANCE_MS, easing: "ease-out" });
}
