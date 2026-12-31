import { useEffect, useState } from "react";

/**
 * Whether to draw what is inside a window. It starts once the page has loaded and has nothing left to do, so the window
 * and its first pictures are ready when it opens. Call the second value on opening, for a visitor who is quicker.
 * The contents stay after that, so they are still there while the window closes.
 */
export function useReadyWindow() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let timer = 0;
    // A short wait rather than requestIdleCallback, which older Safari doesn't have.
    const wait = () => { timer = window.setTimeout(() => setReady(true), 300); };
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });
    return () => {
      window.removeEventListener("load", wait);
      window.clearTimeout(timer);
    };
  }, []);

  return [ready, () => setReady(true)] as const;
}
