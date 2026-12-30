import { Undo2, X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { InkLayer } from "@/lib/giftDesign";
import { drawInk } from "../design/draw";
import { Swatches } from "./Swatches";

type Line = readonly number[];
const THICK = { Thin: 3, Medium: 6, Thick: 11 };

/** A sheet to sign or draw on with a finger, a pencil or the mouse. It covers the editor, so there is room for it. */
export default function SignPad({ colour: first, colours, dark, onAdd, onClose }: {
  colour: string; colours: readonly string[]; dark: boolean; onAdd: (ink: Pick<InkLayer, "lines" | "high" | "colour" | "thick">, wide: number) => void; onClose: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const line = useRef<number[] | null>(null);
  const [lines, setLines] = useState<readonly Line[]>([]);
  const [colour, setColour] = useState(first);
  const [thick, setThick] = useState<keyof typeof THICK>("Medium");

  useEffect(() => {
    const area = canvas.current!;
    const paint = () => {
      const dots = Math.min(3, devicePixelRatio);
      const { clientWidth: w, clientHeight: h } = area;
      Object.assign(area, { width: w * dots, height: h * dots });
      const pen = area.getContext("2d")!;
      pen.setTransform(dots, 0, 0, dots, w * dots / 2, h * dots / 2);
      drawInk(pen, { lines: line.current ? [...lines, line.current] : lines, high: h, colour, thick: THICK[thick], w: 1000 }, w);
    };
    paint();
    const size = new ResizeObserver(paint);
    size.observe(area);
    let frame = 0;
    const live = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    area.addEventListener("pointermove", live);
    area.addEventListener("pointerdown", live);
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", live);
      area.removeEventListener("pointerdown", live);
    };
  }, [lines, colour, thick]);

  const at = (paper: Element, { clientX, clientY }: { clientX: number; clientY: number }) => {
    const { left, top } = paper.getBoundingClientRect();
    return [clientX - left, clientY - top];
  };
  function draw(event: PointerEvent<HTMLCanvasElement>) {
    const now = line.current;
    if (!now) return;
    const steps = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const step of steps.length ? steps : [event]) {
      const [x, y] = at(event.currentTarget, step);
      if (Math.hypot(x - now[now.length - 2], y - now[now.length - 1]) > 2) now.push(x, y);
    }
  }
  function lift() {
    const now = line.current;
    line.current = null;
    if (now) setLines((all) => [...all, now]);
  }

  function add() {
    const half = THICK[thick] / 2;
    const all = (axis: 0 | 1) => lines.flatMap((line) => line.filter((_, i) => i % 2 === axis));
    const [left, top] = [Math.min(...all(0)) - half, Math.min(...all(1)) - half];
    const wide = Math.max(...all(0)) + half - left;
    const high = Math.max(...all(1)) + half - top;
    // In thousandths of its width, without the empty paper around it.
    const step = 1000 / wide;
    onAdd({
      lines: lines.map((line) => line.map((value, i) => Math.round((value - (i % 2 ? top : left)) * step))),
      high: Math.round(high * step), colour, thick: THICK[thick] * step,
    }, wide / canvas.current!.clientWidth);
  }

  const button = "grid size-11 place-items-center rounded-full enabled:hover:bg-cream-deep disabled:text-ink/35";
  return (
    <div role="group" aria-label="Draw or sign" className="absolute inset-0 z-10 grid grid-rows-[auto_minmax(0,1fr)_auto] gap-2 bg-cream px-4 pt-[max(8px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))] md:px-7 md:pb-7">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <button type="button" aria-label="Close without adding" className={`${button} -ml-2`} onClick={onClose}><X size={23} aria-hidden /></button>
        <p className="text-[16px] font-extrabold">Draw or sign</p>
        <button type="button" aria-label="Undo the last line" className={`${button} -mr-2 justify-self-end`} disabled={!lines.length} onClick={() => setLines((all) => all.slice(0, -1))}><Undo2 size={21} aria-hidden /></button>
      </div>
      <div className={`relative overflow-hidden rounded-[22px] shadow-[inset_0_0_0_1px_#14141420] ${dark ? "bg-[#3b3a3f]" : "bg-white"}`}>
        <canvas ref={canvas} role="img" aria-label="Your drawing" className="absolute inset-0 size-full touch-none cursor-crosshair"
          onPointerDown={(event) => {
            if (event.button || line.current) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            line.current = at(event.currentTarget, event);
          }} onPointerMove={draw} onPointerUp={lift} onPointerCancel={lift} />
        {!lines.length && <p className={`pointer-events-none absolute inset-x-4 bottom-4 text-center text-[14px] ${dark ? "text-white/75" : "text-ink/60"}`}>Your signature, a heart, a little drawing</p>}
      </div>
      <div className="grid gap-2 md:mx-auto md:w-full md:max-w-[560px]">
        {colours.length > 1 && <Swatches label="Colour" colours={colours} value={colour} onPick={(next) => next && setColour(next)} />}
        <div className="flex gap-2">
          <div role="group" aria-label="Line" className="flex flex-1 gap-1 rounded-full bg-white p-1">
            {(Object.keys(THICK) as (keyof typeof THICK)[]).map((name) => (
              <button key={name} type="button" aria-label={name} aria-pressed={name === thick} onClick={() => setThick(name)} className="grid h-11 flex-1 place-items-center rounded-full hover:bg-white-hover aria-pressed:bg-chosen">
                <span className="w-7 rounded-full bg-ink" style={{ height: THICK[name] * 0.8 }} />
              </button>
            ))}
          </div>
          <button type="button" disabled={!lines.length} onClick={add} className="photo-button min-h-[52px] w-auto flex-1 rounded-full">Add it</button>
        </div>
      </div>
    </div>
  );
}
