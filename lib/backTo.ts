type Entry = { key: string; index: number; url: string | null };
type Pages = { currentEntry: Entry; entries: () => Entry[] };

/** The visitor's earlier pages on this site, or undefined in a browser that can't tell. */
const earlierPages = () => (window as { navigation?: Pages }).navigation;

export const knowsEarlierPages = () => !!earlierPages();
export const pageKey = () => earlierPages()?.currentEntry.key;

/** Goes back to the latest earlier page that fits, past the ones that don't. Returns false when there is none. */
export function backTo(fits: (page: URL, key: string) => boolean) {
  const pages = earlierPages();
  const earlier = pages?.entries().slice(0, pages.currentEntry.index).reverse() ?? [];
  const steps = earlier.findIndex(({ url, key }) => url && fits(new URL(url), key));
  if (steps < 0) return false;
  window.history.go(-steps - 1);
  return true;
}
