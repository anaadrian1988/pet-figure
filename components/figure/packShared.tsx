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

/** Drag a row with the mouse. Only the gallery opts into flicks on touch and phone-sized previews. */
export function useDragScroll<T extends HTMLElement>({ mobileMomentum = false } = {}) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let pointer: number | null = null;
    let moved = false;
    let momentum = false;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0;
    let frame = 0;
    let restore: ReturnType<typeof setTimeout> | undefined;

    // Let the browser handle vertical page scrolling and pinch zoom.
    if (mobileMomentum) el.style.touchAction = "pan-y pinch-zoom";

    const stopGlide = (snap = true) => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (snap) el.style.scrollSnapType = "";
    };
    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || (!mobileMomentum && e.pointerType !== "mouse")) return;
      momentum = mobileMomentum && (e.pointerType !== "mouse" || window.innerWidth < 768);
      pointer = e.pointerId;
      // Catch a moving row under the finger without jumping to a snap point
      // or treating the release as a tap on the pack passing underneath.
      moved = frame !== 0;
      if (moved) stopGlide(false);
      startX = lastX = e.clientX;
      startY = e.clientY;
      lastTime = e.timeStamp;
      velocity = 0;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const dx = e.clientX - startX;
      if (!moved) {
        if (Math.abs(dx) <= 5 || (momentum && Math.abs(dx) < Math.abs(e.clientY - startY))) return;
        moved = true;
        if (momentum) el.setPointerCapture(e.pointerId);
        clearTimeout(restore);
        el.style.scrollSnapType = "none";
        if (e.pointerType === "mouse") {
          document.body.style.cursor = "grabbing";
          document.body.style.userSelect = "none";
        }
      }
      const dt = e.timeStamp - lastTime;
      if (momentum && dt > 0) {
        const speed = (lastX - e.clientX) / dt;
        velocity = dt > 80 ? 0 : velocity * 0.4 + speed * 0.6;
        lastX = e.clientX;
        lastTime = e.timeStamp;
      }
      el.scrollLeft = startLeft - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      pointer = null;
      if (e.pointerType === "mouse" && moved) {
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
      if (!moved) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Holding still before release means the user wants to stop here.
      if (reduced || e.type === "pointercancel" || e.timeStamp - lastTime > 80) velocity = 0;
      const from = el.scrollLeft;
      // Estimate 240ms of travel, capped at a screen and a half for fast flicks.
      const travel = Math.sign(velocity) * Math.min(Math.abs(velocity) * 240, el.clientWidth * 1.5);
      const projected = from + travel;
      const kids = [...el.children] as HTMLElement[];
      const base = kids[0]?.offsetLeft ?? 0;
      const nearest = kids.reduce((best, k) => {
        const x = k.offsetLeft - base;
        return Math.abs(x - projected) < Math.abs(best - projected) ? x : best;
      }, 0);
      const target = Math.min(nearest, el.scrollWidth - el.clientWidth);
      if (momentum && (reduced || Math.abs(target - from) <= 1)) {
        el.scrollLeft = target;
        stopGlide();
        return;
      }
      if (momentum) {
        const start = performance.now();
        const duration = Math.min(640, 180 + Math.abs(target - from) * 1.2);
        const glide = (now: number) => {
          const progress = Math.min(1, Math.max(0, now - start) / duration);
          el.scrollLeft = target + (from - target) * (1 - progress) ** 3;
          if (progress < 1) frame = requestAnimationFrame(glide);
          else stopGlide();
        };
        frame = requestAnimationFrame(glide);
        return;
      }
      el.scrollTo({ left: target, behavior: reduced ? "instant" : "smooth" });
      restore = setTimeout(() => (el.style.scrollSnapType = ""), 450);
    };
    // Swallow the click that ends a drag, before links and buttons inside see it.
    const onClick = (e: MouseEvent) => {
      if (!moved || e.detail === 0) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const noNativeDrag = (e: DragEvent) => e.preventDefault();
    const interrupt = (event: Event) => {
      if (!frame) return;
      if (event.type === "pointerdown" && el.contains(event.target as Node)) return;
      stopGlide();
    };

    if (mobileMomentum) {
      window.addEventListener("pointerdown", interrupt, true);
      window.addEventListener("keydown", interrupt, true);
      el.addEventListener("wheel", interrupt, { passive: true });
    }
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", noNativeDrag);
    return () => {
      clearTimeout(restore);
      stopGlide();
      if (mobileMomentum) el.style.touchAction = "";
      window.removeEventListener("pointerdown", interrupt, true);
      window.removeEventListener("keydown", interrupt, true);
      el.removeEventListener("wheel", interrupt);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", noNativeDrag);
    };
  }, [mobileMomentum]);
  return ref;
}
