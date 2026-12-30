import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { neutral } from "@/lib/portraitEffects";
import { centered, type Crop } from "@/lib/portraitPictures";

import type { PortraitOptions } from "@/lib/portraitOptions";

export type Draft = Crop & { finish: PortraitOptions["frame"] };
type Point = { x: number; y: number };
const middle = { x: 0.5, y: 0.5 };
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const same = (a: Draft, b: Draft) => Object.keys({ ...a, ...b }).every((key) => a[key as keyof Draft] === b[key as keyof Draft]);

// Map a point in the old frame to its new position. Keep the image under the fingers
// during a pinch, or under the cursor during a wheel zoom, without exposing blank edges.
function move(ratio: number, crop: Draft, from: Point, to: Point, scale: number) {
  const zoom = Math.max(1, Math.min(3, scale));
  const axis = (key: keyof Point) => {
    const base = (crop.fit ? Math.min : Math.max)(1, key === "x" ? ratio : 1 / ratio);
    const travel = base * zoom - 1;
    if (travel < 1e-8) return 0.5;
    return clamp(((from[key] + crop[key] * (base * crop.zoom - 1)) * zoom / crop.zoom - to[key]) / travel);
  };
  return { ...crop, zoom, x: axis("x"), y: axis("y") };
}

function gesture(points: Map<number, Point>, frame: DOMRect) {
  const [a, b = a] = points.values();
  return {
    centre: { x: ((a.x + b.x) / 2 - frame.left) / frame.width, y: ((a.y + b.y) / 2 - frame.top) / frame.height },
    distance: Math.hypot(a.x - b.x, a.y - b.y),
  };
}

/** `edited` is an earlier edit, on top of the picture as it was made (`start`). `ratioOf`: the picture's shape against its opening. */
export function useCrop({ start: made, edited, ratioOf }: {
  start: Pick<Draft, "fit" | "finish">; edited?: Crop; ratioOf: (border: Crop["border"]) => number;
}) {
  const clean: Draft = { ...centered, ...neutral, border: "None", ...made };
  const initial: Draft = { ...clean, ...edited, finish: made.finish };
  const [crop, setCrop] = useState(initial);
  const ratio = ratioOf(crop.border);
  const [moving, setMoving] = useState(false);
  const [history, setHistory] = useState<{ past: Draft[]; future: Draft[] }>({ past: [], future: [] });
  const frame = useRef<HTMLSpanElement>(null);
  const points = useRef(new Map<number, Point>());
  // Pointer events can arrive faster than React paints. Keep the latest value for the next event.
  const current = useRef(initial);
  const start = useRef<Draft | null>(null);
  const tap = useRef<Point | null>(null);

  function update(next: Draft) {
    current.current = next;
    setCrop(next);
  }

  function begin() {
    start.current ??= current.current;
    setMoving(true);
  }

  function finish() {
    const before = start.current;
    start.current = null;
    setMoving(false);
    if (!before || same(before, current.current)) return;
    setHistory(({ past }) => ({ past: [...past.slice(-39), before], future: [] }));
  }

  function step(next: Draft) {
    start.current ??= current.current;
    update(next);
    finish();
  }

  function travel(redo: boolean) {
    const { past, future } = history;
    const target = (redo ? future : past).at(-1);
    if (!target || moving) return;
    setHistory(redo
      ? { past: [...past, crop], future: future.slice(0, -1) }
      : { past: past.slice(0, -1), future: [...future, crop] });
    update(target);
  }

  function adjust(next: Draft) {
    if (start.current) update(next);
    else step(next);
  }

  function zoomTo(zoom: number) {
    adjust(move(ratio, current.current, middle, middle, zoom));
  }

  useEffect(() => {
    const area = frame.current;
    if (!area) return;
    let timer: ReturnType<typeof setTimeout>;
    function zoom(event: WheelEvent) {
      if (!frame.current || points.current.size || event.metaKey) return;
      event.preventDefault();
      const bounds = frame.current.getBoundingClientRect();
      const anchor = { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height };
      const delta = event.deltaY * (event.deltaMode ? 16 : 1);
      begin();
      update(move(ratio, current.current, anchor, anchor, current.current.zoom * Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.002))));
      clearTimeout(timer);
      timer = setTimeout(() => { if (!points.current.size) finish(); }, 180);
    }
    area.addEventListener("wheel", zoom, { passive: false });
    return () => {
      clearTimeout(timer);
      area.removeEventListener("wheel", zoom);
    };
  }, [ratio]);

  function down(event: PointerEvent<HTMLSpanElement>) {
    if (event.button !== 0 || points.current.size >= 2) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = { x: event.clientX, y: event.clientY };
    points.current.set(event.pointerId, point);
    tap.current = points.current.size === 1 ? point : null;
    begin();
  }

  function drag(event: PointerEvent<HTMLSpanElement>) {
    const active = points.current;
    if (!active.has(event.pointerId) || !frame.current) return;
    if (tap.current && Math.hypot(event.clientX - tap.current.x, event.clientY - tap.current.y) < 4) return;
    tap.current = null;
    const bounds = frame.current.getBoundingClientRect();
    const before = gesture(active, bounds);
    active.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = gesture(active, bounds);
    const factor = before.distance > 0 ? after.distance / before.distance : 1;
    update(move(ratio, current.current, before.centre, after.centre, current.current.zoom * factor));
  }

  function end(event: PointerEvent<HTMLSpanElement>) {
    if (!points.current.has(event.pointerId) || !frame.current) return;
    if (event.type === "pointerup" && tap.current) {
      const { centre } = gesture(points.current, frame.current.getBoundingClientRect());
      const zoom = current.current.zoom;
      update(move(ratio, current.current, centre, middle, zoom === 1 ? 1.5 : zoom));
    }
    tap.current = null;
    points.current.delete(event.pointerId);
    if (!points.current.size) finish();
  }

  function onKeyDown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      travel(event.shiftKey);
      return;
    }
    if (event.target instanceof HTMLInputElement || event.ctrlKey || event.metaKey || event.altKey) return;
    const delta = event.shiftKey ? 0.1 : 0.02;
    const offsets: Record<string, Point> = {
      ArrowLeft: { x: -delta, y: 0 }, ArrowRight: { x: delta, y: 0 },
      ArrowUp: { x: 0, y: -delta }, ArrowDown: { x: 0, y: delta },
    };
    const offset = offsets[event.key];
    if (offset) step(move(ratio, crop, middle, { x: 0.5 + offset.x, y: 0.5 + offset.y }, crop.zoom));
    else if (event.key === "+" || event.key === "=") zoomTo(crop.zoom + 0.1);
    else if (event.key === "-") zoomTo(crop.zoom - 0.1);
    else return;
    event.preventDefault();
  }

  return {
    crop, moving, frame, zoomTo, onKeyDown,
    change: (patch: Partial<Draft>) => adjust({ ...current.current, ...patch }),
    undo: () => travel(false), redo: () => travel(true), reset: () => step(clean),
    canUndo: !!history.past.length, canRedo: !!history.future.length, canReset: !same(crop, clean),
    pointers: { onPointerDown: down, onPointerMove: drag, onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end },
    slider: { onPointerDown: begin, onPointerUp: finish, onPointerCancel: finish, onLostPointerCapture: finish, onBlur: finish },
  };
}
