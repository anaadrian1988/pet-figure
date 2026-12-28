type Entries = { currentEntry: { index: number }; entries: () => { url: string | null }[] };

/** The visitor's earlier pages on this site, or undefined in a browser that can't tell. */
const earlierPages = () => (window as { navigation?: Entries }).navigation;

export const knowsEarlierPages = () => !!earlierPages();

/** Goes back to the latest earlier page that fits, past the ones that don't. Returns false when there is none. */
export function backTo(fits: (page: URL) => boolean) {
  const pages = earlierPages();
  const earlier = pages?.entries().slice(0, pages.currentEntry.index).reverse() ?? [];
  const steps = earlier.findIndex(({ url }) => url && fits(new URL(url)));
  if (steps < 0) return false;
  window.history.go(-steps - 1);
  return true;
}

/** Back to the cart it was opened from. Opening the cart again would leave the gift behind it, and closing the cart would return to the gift. */
export const backToCart = () => backTo((page) => page.pathname === "/cart");
