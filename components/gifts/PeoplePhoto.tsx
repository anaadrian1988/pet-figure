/* eslint-disable @next/next/no-img-element -- the visitor's own photo, only in this tab */
import { Check } from "lucide-react";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import type { Face, Photo } from "@/lib/findFaces";

type Place = Pick<Face, "x" | "y" | "size">;
const SLOP = 6;

/** Fills the space with the photo, moved to the heads. When they don't all fit that way, more of the photo shows. */
function placePhoto({ width, height }: Photo, [wide, high]: readonly [number, number], heads: readonly Place[]) {
  const reach = (key: "x" | "y") => {
    const all = heads.flatMap((head) => [head[key] - head.size * 0.62, head[key] + head.size * 0.62]);
    const end = key === "x" ? width : height;
    return all.length ? [Math.max(0, Math.min(...all)), Math.min(end, Math.max(...all))] : [0, end];
  };
  const [left, right] = reach("x");
  const [top, bottom] = reach("y");
  const cover = Math.max(wide / width, high / height);
  const contain = Math.min(wide / width, high / height);
  const scale = Math.max(contain, Math.min(cover, wide / (right - left), high / (bottom - top)));
  const start = (space: number, size: number, middle: number) => (size <= space ? (space - size) / 2 : Math.min(0, Math.max(space - size, space / 2 - middle)));
  return { scale, x: start(wide, width * scale, ((left + right) / 2) * scale), y: start(high, height * scale, ((top + bottom) / 2) * scale) };
}

/** The photo with a circle around everyone. Tap a circle to choose, drag it to move it, and tap anywhere else to add one. */
export default function PeoplePhoto({ photo, faces, chosen, onToggle, onMove, onAdd }: {
  photo: Photo; faces: readonly Face[]; chosen: readonly string[]; onToggle: (id: string) => void; onMove: (id: string, place: Place) => void; onAdd: (place: Place) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState<readonly [number, number]>();
  // Where the photo is stays the same while a circle is moved.
  const [heads] = useState(faces);
  const drag = useRef<{ id?: string; x: number; y: number; moved: boolean } | null>(null);
  const [moving, setMoving] = useState<{ id: string } & Place>();

  useLayoutEffect(() => {
    const measure = () => box.current && setSpace([box.current.clientWidth, box.current.clientHeight]);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const view = space && placePhoto(photo, space, heads);
  const at = (event: PointerEvent) => {
    const bounds = box.current!.getBoundingClientRect();
    return { x: (event.clientX - bounds.left - view!.x) / view!.scale, y: (event.clientY - bounds.top - view!.y) / view!.scale };
  };

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-[#e6d8c4]"
      onPointerDown={(event) => {
        const id = (event.target as Element).closest<HTMLElement>("[data-face]")?.dataset.face;
        drag.current = { id, x: event.clientX, y: event.clientY, moved: false };
        if (id) event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        const face = start?.id && faces.find(({ id }) => id === start.id);
        if (!face || (!start.moved && Math.hypot(event.clientX - start.x, event.clientY - start.y) < SLOP)) return;
        start.moved = true;
        const by = (from: number, to: number, end: number, value: number) => Math.min(end, Math.max(0, value + (to - from) / view!.scale));
        setMoving({ id: face.id, size: face.size, x: by(start.x, event.clientX, photo.width, face.x), y: by(start.y, event.clientY, photo.height, face.y) });
      }}
      onPointerCancel={() => { drag.current = null; setMoving(undefined); }}
      onPointerUp={(event) => {
        const start = drag.current;
        drag.current = null;
        if (!start || !view) return;
        if (moving) {
          onMove(moving.id, moving);
          setMoving(undefined);
        } else if (start.id) onToggle(start.id);
        else if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < SLOP) {
          const place = at(event);
          const sizes = faces.filter((face) => face.photo === photo).map(({ size }) => size).sort((a, b) => a - b);
          if (place.x >= 0 && place.y >= 0 && place.x <= photo.width && place.y <= photo.height) {
            onAdd({ ...place, size: sizes[sizes.length >> 1] ?? Math.min(photo.width, photo.height) * 0.4 });
          }
        }
      }}>
      <img src={photo.src} alt="Your photo" draggable={false} className="pointer-events-none absolute max-w-none select-none"
        style={view ? { left: view.x, top: view.y, width: photo.width * view.scale, height: photo.height * view.scale } : { inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      {view && faces.map((face, i) => {
        if (face.photo !== photo) return null;
        const { x, y, size } = moving?.id === face.id ? moving : face;
        const on = chosen.includes(face.id);
        const wide = Math.max(44, size * view.scale);
        // The check mark sits on the right of the circle, unless that is off the screen.
        const right = view.x + x * view.scale + wide * 0.354 + 11 <= space![0];
        return (
          <button key={face.id} type="button" data-face={face.id} aria-pressed={on} aria-label={`Face ${i + 1}`}
            // A tap and a drag are handled above. This is for the keyboard.
            onClick={(event) => { if (event.detail === 0) onToggle(face.id); }}
            className={`absolute -translate-1/2 touch-none rounded-full border-3 shadow-[0_0_0_1px_#0000001f,inset_0_0_0_1px_#0000001f] ${on ? "border-toy-yellow" : "border-white/75"}`}
            style={{ left: view.x + x * view.scale, top: view.y + y * view.scale, width: wide, height: wide }}>
            {on && <span className={`absolute top-[14.6%] ${right ? "left-[85.4%]" : "left-[14.6%]"} grid size-[22px] -translate-1/2 place-items-center rounded-full bg-toy-yellow`}><Check size={14} strokeWidth={3} aria-hidden /></span>}
          </button>
        );
      })}
    </div>
  );
}
