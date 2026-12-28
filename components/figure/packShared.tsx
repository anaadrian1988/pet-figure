"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEventHandler } from "react";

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

/** Touch and trackpad gestures stay native. Only a left mouse drag needs help. */
export function useDragScroll<T extends HTMLElement>({ previewMomentum = false } = {}) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let pointer: number | null = null;
    let moved = false;
    let startX = 0;
    let left = 0;
    let maxLeft = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0;
    let restore: ReturnType<typeof setTimeout> | undefined;

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      if (!moved) {
        if (Math.abs(e.clientX - startX) <= 5) return;
        moved = true;
        clearTimeout(restore);
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "";
        el.style.scrollSnapType = "none";
      }
      // Discard overshoot at either end so reversing direction responds immediately.
      const next = Math.max(0, Math.min(maxLeft, left + lastX - e.clientX));
      const dt = e.timeStamp - lastTime;
      if (dt > 0) velocity = dt > 80 ? 0 : velocity * 0.4 + (next - left) / dt * 0.6;
      // Apply the current mouse position before the next paint without queuing
      // a second frame. All geometry was measured at pointerdown.
      if (next !== left) el.scrollLeft = next;
      left = next;
      lastX = e.clientX;
      lastTime = e.timeStamp;
    };

    const stopListening = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("blur", finish);
    };

    const finish = (e: PointerEvent | FocusEvent) => {
      if ("pointerId" in e && e.pointerId !== pointer) return;
      pointer = null;
      stopListening();
      if (!moved) return;
      delete el.dataset.dragging;

      // Preserve flicks when using a mouse inside the phone preview.
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const flick = previewMomentum && window.innerWidth < 768 && !reduced &&
        e.type === "pointerup" && e.timeStamp - lastTime < 80;
      const travel = flick ? Math.sign(velocity) * Math.min(Math.abs(velocity) * 240, el.clientWidth * 1.5) : 0;
      const projected = el.scrollLeft + travel;
      const cards = [...el.children] as HTMLElement[];
      const style = getComputedStyle(el);
      const inset = (parseFloat(style.scrollPaddingLeft) || 0) - parseFloat(style.paddingLeft);
      const base = (cards[0]?.offsetLeft ?? 0) + inset;
      const end = el.scrollWidth - el.clientWidth;
      const target = cards.reduce((best, card) => {
        const x = Math.min(end, Math.max(0, card.offsetLeft - base));
        return Math.abs(x - projected) < Math.abs(best - projected) ? x : best;
      }, 0);
      el.scrollTo({ left: target, behavior: reduced ? "instant" : "smooth" });
      restore = setTimeout(() => {
        el.style.scrollSnapType = "";
        restore = undefined;
      }, reduced ? 0 : 500);
    };

    const onDown = (e: PointerEvent) => {
      moved = false;
      if (e.pointerType !== "mouse" || e.button !== 0 || !e.isPrimary) return;
      maxLeft = el.scrollWidth - el.clientWidth;
      if (maxLeft <= 0) return;
      pointer = e.pointerId;
      startX = lastX = e.clientX;
      lastTime = e.timeStamp;
      left = el.scrollLeft;
      // A quick second grab should stop the previous release animation here.
      if (restore !== undefined) el.scrollTo({ left, behavior: "instant" });
      velocity = 0;
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", finish);
      window.addEventListener("pointercancel", finish);
      window.addEventListener("blur", finish);
    };
    const onClick = (e: MouseEvent) => {
      if (!moved || e.detail === 0) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const noNativeDrag = (e: DragEvent) => e.preventDefault();

    el.addEventListener("pointerdown", onDown, { passive: true });
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", noNativeDrag);
    return () => {
      clearTimeout(restore);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", noNativeDrag);
      stopListening();
    };
  }, [previewMomentum]);
  return ref;
}

/**
 * The scrolling row of choices under the big picture (Pick your action figure, Pick your portrait): which one is chosen,
 * the arrow keys, and the fades at its ends. `shelf` is the open tab: call `reset` when it changes.
 */
export function useStrip(count: number, shelf: string) {
  const [index, setIndex] = useState(0);
  const row = useDragScroll<HTMLDivElement>({ previewMomentum: true });

  useEffect(() => {
    const el = row.current;
    if (!el?.firstElementChild || !el.lastElementChild) return;
    // Only the two ends affect the fades. Labels scroll with their artwork.
    const first = el.firstElementChild;
    const last = el.lastElementChild;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        el.toggleAttribute(target === first ? "data-more-left" : "data-more-right", intersectionRatio < 0.98);
      }
    }, { root: el, threshold: 0.98 });
    observer.observe(first);
    observer.observe(last);
    return () => observer.disconnect();
  }, [row, shelf]);

  function select(next: number) {
    const position = (next + count) % count;
    setIndex(position);
    const el = row.current;
    if (!el) return;
    const card = el.children[position].getBoundingClientRect();
    const bounds = el.getBoundingClientRect();
    if (card.left < bounds.left - 1 || card.right > bounds.right + 1) {
      const inset = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
      const left = inset > 0 && card.right > bounds.right
        ? card.right - bounds.right + inset
        : card.left - bounds.left - inset;
      el.scrollBy({ left });
    }
  }

  function reset() {
    setIndex(0);
    row.current?.scrollTo({ left: 0, behavior: "instant" });
  }

  function onKeyDown(event: KeyboardEvent) {
    const keys: Record<string, number> = {
      ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1, ArrowDown: index + 1,
      Home: 0, End: count - 1,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    row.current?.querySelectorAll("button")[(next + count) % count].focus({ preventScroll: true });
  }

  return { index, row, select, reset, onKeyDown };
}
