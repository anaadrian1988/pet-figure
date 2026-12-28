import { Crop as CropIcon, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { centered, cropPicture, type Crop } from "@/lib/portraitPictures";
import type { ChoiceProps } from "./choices";
import { PortraitDialog } from "./PortraitDialog";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

type Props = Pick<ChoiceProps, "options" | "change"> & { src: string; index: number; tile?: string };

export default function EditPicture(props: Props) {
  return (
    <PortraitDialog title={props.tile ?? "Adjust portrait"}
      label={<><CropIcon size={17} aria-hidden /><span className={props.tile ? "sr-only" : ""}>Adjust<span className="sr-only"> {props.tile ?? "portrait"}</span></span></>}
      className={`absolute flex h-11 items-center gap-1.5 rounded-[14px] bg-white px-3 text-[13px] font-bold text-ink shadow-sm hover:bg-cream-deep ${props.tile ? "bottom-0 right-[calc((100%-140px)/2)] w-11 justify-center scroll-mb-[204px]" : "bottom-2.5 left-2.5"}`}>
      <CropForm {...props} />
    </PortraitDialog>
  );
}

/** Always crop from the first preview, so repeated edits never compound or touch the uploaded file. */
function CropForm({ src, options, change, index, tile }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const start = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const [crop, set] = useState(options.edits[index]?.crop ?? centered);
  const [loaded, setLoaded] = useState(false);
  const { zoom, x, y } = crop;
  return (
    <form method="dialog" className="mx-auto max-w-[410px]" onSubmit={() => {
      const edits = { ...options.edits };
      if (zoom === 1) delete edits[index];
      else edits[index] = { crop, src: cropPicture(image.current!, crop) };
      change({ edits });
    }}>
      <div className={`relative mx-auto touch-none overflow-hidden rounded-xl select-none ${tile ? "aspect-square max-w-[43dvh]" : "aspect-[3/4] max-w-[32dvh]"} ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
        onPointerDown={(event) => {
          if (!event.isPrimary || zoom === 1) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = { x: event.clientX, y: event.clientY, crop };
        }}
        onPointerMove={(event) => {
          const down = start.current;
          if (!down || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const { width, height } = event.currentTarget.getBoundingClientRect();
          set({ zoom, x: clamp(down.crop.x - (event.clientX - down.x) / (width * (zoom - 1))),
            y: clamp(down.crop.y - (event.clientY - down.y) / (height * (zoom - 1))) });
        }}
        onLostPointerCapture={() => { start.current = null; }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local preview doubles as the canvas source */}
        <img ref={image} alt="Crop preview" src={src} draggable={false} onLoad={() => setLoaded(true)} className="size-full"
          style={{ transform: `scale(${zoom})`, transformOrigin: `${100 * x}% ${100 * y}%` }} />
      </div>
      <p className="my-2 text-center text-[13px]">Zoom in, then drag or use the sliders.</p>
      {(["zoom", "x", "y"] as const).map((field) => (
        <label key={field} className="flex min-h-11 items-center gap-3 text-sm font-bold">
          <span className="w-20">{field === "zoom" ? "Zoom" : field === "x" ? "Horizontal" : "Vertical"}</span>
          <input type="range" min={field === "zoom" ? 1 : 0} max={field === "zoom" ? 3 : 1} step={0.01}
            value={crop[field]} disabled={field !== "zoom" && zoom === 1} className="h-10 min-w-0 flex-1 accent-toy-red"
            onChange={(event) => set({ ...crop, [field]: event.target.valueAsNumber })} />
        </label>
      ))}
      <div className="mt-2 flex items-center gap-4">
        <button type="button" className="flex min-h-11 items-center gap-2 px-2 text-sm font-bold" onClick={() => set(centered)}>
          <RotateCcw size={16} aria-hidden /> Reset
        </button>
        <button type="submit" className="photo-button disabled:opacity-50" disabled={!loaded}>Apply crop</button>
      </div>
    </form>
  );
}
