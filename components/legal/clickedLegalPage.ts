import { LEGAL_PAGES } from "@/lib/legal";

/** The legal text that a plain click on a link asks for. A click for a new tab is left to the browser. */
export function clickedLegalPage(event: Pick<MouseEvent, "target" | "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">) {
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link || link.target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  return link.origin === location.origin ? LEGAL_PAGES.find(({ href }) => href === link.pathname) : undefined;
}
