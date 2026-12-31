"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** A quicker page shows no line, which would only be a flash. */
const PATIENCE_MS = 180;
/** A page that never came: the visitor is offline, for example. */
const GIVE_UP_MS = 20_000;

/**
 * The site's loading pattern: what is there stays until the next page is ready. If a link takes longer than usual, a red
 * line grows along the top of the screen: slowly at first, and quickly to the end once the page is there.
 * Back and forward are instant (PageFade) and don't use it.
 */
export default function LoadingLine() {
  const pathname = usePathname();
  const line = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const growing = useRef<Animation>(undefined);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    growing.current?.cancel();
    growing.current = undefined;
  };

  useEffect(() => {
    const grow = () => {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      growing.current = line.current?.animate(still ? { opacity: [1, 1] } : [
        { opacity: 1, transform: "scaleX(0)", easing: "ease-in" },
        { opacity: 1, transform: "scaleX(.7)", offset: 0.1, easing: "ease-out" },
        { opacity: 1, transform: "scaleX(.94)" },
      ], { duration: 10_000, fill: "forwards" });
    };
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      // `data-window`: a link that opens a window over this page, like the cart.
      if (link.target || link.hasAttribute("download") || "window" in link.dataset || link.origin !== location.origin || link.pathname === location.pathname) return;
      stop();
      timers.current = [window.setTimeout(grow, PATIENCE_MS), window.setTimeout(stop, GIVE_UP_MS)];
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", stop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", stop);
      stop();
    };
  }, []);

  // The page is there: to the end from wherever the line is, and away.
  useLayoutEffect(() => {
    const from = growing.current && line.current && getComputedStyle(line.current).transform;
    stop();
    if (from) line.current?.animate([
      { opacity: 1, transform: from, easing: "ease-out" },
      { opacity: 1, transform: "none", offset: 0.6 },
      { opacity: 0, transform: "none" },
    ], 270);
  }, [pathname]);

  return <div ref={line} aria-hidden className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-60 h-[3px] origin-left bg-toy-red opacity-0" />;
}
