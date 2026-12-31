"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { fadeIn, markArrival } from "@/lib/fadeIn";
import { keepPlace, markReturn, returnToPlace } from "@/lib/pageReturn";

/**
 * Fades in a page opened from a link. The top bar stays still. Going back or forward is instant, and shows the page
 * where the visitor left it (lib/pageReturn.ts). So is a link that the page handles itself, like the tabs of the legal texts.
 * The homepage has its own entrance (hero-rise, and useSectionEntrance in SiteHeader).
 */
export default function PageFade() {
  const pathname = usePathname();
  const shown = useRef(pathname);
  const clicked = useRef("");

  // Remember the clicked link rather than listen for the back button: Next shows the earlier page before we would hear of it.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      clicked.current = link && !event.defaultPrevented ? link.pathname : "";
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    // Between Back and the earlier page the browser may already scroll, while this page is still on screen.
    let leaving = false;
    const onScroll = () => {
      if (location.pathname === shown.current) leaving = false;
      if (!leaving) keepPlace(shown.current);
    };
    const onHistory = () => { leaving = location.pathname !== shown.current; };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onHistory, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onHistory, true);
    };
  }, []);

  useLayoutEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    const fromLink = clicked.current === pathname;
    clicked.current = "";
    if (!fromLink) {
      markReturn();
      returnToPlace(pathname);
    }
    if (!fromLink || pathname === "/") return;
    markArrival();
    // Next keeps earlier pages hidden in the document, so look for the visible header. The page is what follows it.
    const header = [...document.querySelectorAll<HTMLElement>(".site-header")].find((item) => item.offsetParent);
    for (let item = header?.nextElementSibling; item; item = item.nextElementSibling) fadeIn(item);
  }, [pathname]);

  return null;
}
