import { useRef, useState } from "react";
import type { Design } from "@/lib/giftDesign";

/** The design being edited, with undo. A move with a finger, a slider or some typing is one step: from `begin` to `finish`. */
export function useDesign(start: Design, onShow: (design: Design) => void) {
  const [design, setDesign] = useState(start);
  // A finger is faster than React paints, so the newest one is here.
  const live = useRef(start);
  const before = useRef<Design | null>(null);
  const past = useRef<Design[]>([]);
  const future = useRef<Design[]>([]);
  const [can, setCan] = useState({ undo: false, redo: false });

  function show(next: Design, render = true) {
    live.current = next;
    if (render) setDesign(next);
    onShow(next);
  }
  const count = () => setCan({ undo: !!past.current.length, redo: !!future.current.length });
  function begin() {
    before.current ??= live.current;
  }
  function finish() {
    const from = before.current;
    before.current = null;
    setDesign(live.current);
    if (!from || from === live.current) return;
    past.current = [...past.current.slice(-49), from];
    future.current = [];
    count();
  }
  function change(next: Design) {
    if (before.current) return show(next);
    begin();
    show(next);
    finish();
  }
  function travel(from: typeof past, to: typeof past) {
    finish();
    const target = from.current.pop();
    if (!target) return;
    to.current.push(live.current);
    show(target);
    count();
  }
  return {
    design, live, show, begin, finish, change, can,
    undo: () => travel(past, future), redo: () => travel(future, past),
    slider: { onPointerDown: begin, onPointerUp: finish, onPointerCancel: finish, onLostPointerCapture: finish, onBlur: finish },
    typing: { onFocus: begin, onBlur: finish },
  };
}
