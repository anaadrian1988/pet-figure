"use client";

import { useEffect, useRef, type PointerEventHandler } from "react";

/** Manual swiping for a single example, leaving page scrolling to the browser. */
export function useSwipe(change: (step: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown: PointerEventHandler = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    start.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerUp: PointerEventHandler = (event) => {
    if (!event.isPrimary || !start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) change(dx > 0 ? -1 : 1);
  };
  return { onPointerDown, onPointerUp, onPointerCancel: () => { start.current = null; } };
}

/**
 * Lets a mouse hold a sideways row and drag it, like a finger does on a phone. A drag that moves more
 * than a few pixels does not count as a click, so letting go over a card does not open it. On release
 * the row glides to the nearest card. Touch keeps the browser's own swiping.
 */
export function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    let restore: ReturnType<typeof setTimeout> | undefined;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        clearTimeout(restore);
        el.style.scrollSnapType = "none";
        el.style.scrollBehavior = "auto";
        document.body.style.cursor = "grabbing";
        document.body.style.userSelect = "none";
      }
      if (moved) el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      if (!moved) return;
      // Glide to the card nearest the left edge, then hand back to the browser's snapping.
      const kids = [...el.children] as HTMLElement[];
      const base = kids[0]?.offsetLeft ?? 0;
      const target = kids.reduce((best, k) => {
        const x = k.offsetLeft - base;
        return Math.abs(x - el.scrollLeft) < Math.abs(best - el.scrollLeft) ? x : best;
      }, 0);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ left: target, behavior: reduced ? "instant" : "smooth" });
      restore = setTimeout(() => (el.style.scrollSnapType = ""), 450);
    };
    // Swallow the click that ends a drag, before links and buttons inside see it.
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const noNativeDrag = (e: DragEvent) => e.preventDefault();

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", noNativeDrag);
    return () => {
      clearTimeout(restore);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", noNativeDrag);
    };
  }, []);
  return ref;
}
