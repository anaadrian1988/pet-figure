"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { isReturn } from "@/lib/pageReturn";

/**
 * Fades its content up once, the first time it scrolls into view (styles: `[data-reveal]` in globals.css).
 * The space is always kept, so nothing around it moves. Content that is already on screen, and visitors who come
 * back to the page or prefer reduced motion, simply see it in place. `order` staggers items that sit side by side.
 */
export default function Reveal({ order = 0, className, children }: { order?: number; className?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.reveal || isReturn()) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.reveal = "wait";
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also show it when it was jumped past, so it is never missing on the way back up.
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        el.dataset.reveal = "in";
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} className={className} style={{ "--reveal-order": order } as CSSProperties}>
      {children}
    </div>
  );
}
