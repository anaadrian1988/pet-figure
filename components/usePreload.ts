import { useEffect, useRef } from "react";
import { useReadyWindow } from "./useReadyWindow";

/** Loads pictures that a next tap will show, once the page itself is done, and keeps them while the page is open. */
export function usePreload(sources: readonly string[]) {
  const [ready] = useReadyWindow();
  const kept = useRef(new Map<string, HTMLImageElement>());
  const list = sources.join(" ");

  useEffect(() => {
    if (!ready) return;
    for (const src of list.split(" ")) {
      if (kept.current.has(src)) continue;
      const image = new Image();
      image.fetchPriority = "low";
      image.src = src;
      kept.current.set(src, image);
    }
  }, [ready, list]);
}
