import { Check, Crop as CropIcon, Minus, Plus, Redo2, RotateCcw, Undo2, X } from "lucide-react";
import { useId, useRef, useState, type CSSProperties } from "react";
import { centered, cropPicture, photoStyle } from "@/lib/portraitPictures";
import { PRODUCTS } from "@/lib/portraitOptions";
import ProductView, { coverRatio } from "./ProductView";
import type { ChoiceProps } from "./choices";
import { PortraitDialog } from "./PortraitDialog";
import { useCrop } from "./useCrop";
import "./EditPicture.css";

type Props = Pick<ChoiceProps, "options" | "change"> & { src: string; index: number; tile?: string };

export default function EditPicture(props: Props) {
  return (
    <PortraitDialog editor title={props.tile ?? "Adjust portrait"}
      label={<><CropIcon size={17} aria-hidden /><span className={props.tile ? "sr-only" : ""}>Adjust<span className="sr-only"> {props.tile ?? "portrait"}</span></span></>}
      className={`absolute flex h-11 items-center gap-1.5 rounded-[14px] bg-white px-3 text-[13px] font-bold text-ink shadow-sm hover:bg-cream-deep ${props.tile ? "bottom-0 right-[calc((100%-140px)/2)] w-11 justify-center scroll-mb-[204px]" : "bottom-2.5 left-2.5"}`}>
      <CropForm {...props} />
    </PortraitDialog>
  );
}

const round = "grid size-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_1px_4px_#14141415,inset_0_0_0_1px_#14141412] enabled:hover:bg-cream-deep disabled:text-ink/35";
const tool = "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-[13px] font-bold enabled:hover:bg-cream-deep disabled:text-ink/40";

/** All changes are local to the dialog until Apply. Start every edit from the first preview. */
function CropForm({ src, options, change, index, tile }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const help = useId();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const { frame, ...editor } = useCrop(options.edits[index]?.crop ?? centered, coverRatio(options, !!tile));
  const { crop, moving, zoomTo } = editor;
  const { zoom } = crop;
  const scale = Math.round(zoom * 100);
  const gift = PRODUCTS.find((gift) => gift.id === options.product)!;
  const format = tile ? "Wall tile · 20 × 20 cm" : gift.id === "print" ? `Framed print · ${options.printSize} cm` : gift.name;

  return (
    <form method="dialog" className="crop-form" onKeyDown={editor.onKeyDown} onSubmit={(event) => {
      if (!loaded || !image.current) return event.preventDefault();
      const edits = { ...options.edits };
      if (!editor.canReset) delete edits[index];
      else edits[index] = { crop, src: cropPicture(image.current, crop) };
      change({ edits });
    }}>
      <header className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-[clamp(16px,5vw,21px)] leading-tight md:text-[25px]">{tile ?? <>Adjust <span className="text-toy-red">portrait</span></>}</h2>
          <p className="mt-1 text-[13px] font-semibold text-ink/70">{format}</p>
        </div>
        <button type="button" className={round} aria-label="Close" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
          <X size={20} aria-hidden />
        </button>
      </header>

      <div className="crop-stage">
        <ProductView options={options} tile={!!tile} src={src}>
        <span ref={frame} {...editor.pointers} tabIndex={0} role="group" aria-label="Position photo" aria-describedby={help}
          className="crop-window touch-none select-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-toy-blue"
          data-moving={moving} data-zoomed={zoom > 1}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the local preview is also the canvas source */}
          <img ref={image} alt="Crop preview" src={src} draggable={false} onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
            className="pointer-events-none size-full object-cover" style={photoStyle(crop)} />
          <span aria-hidden className="crop-guides" />
        </span>
        </ProductView>
      </div>

      <div className="crop-controls">
        <p id={help} className="text-center text-[13px] font-medium text-ink/75 md:text-left md:text-sm">
          {failed ? <span role="alert">Couldn’t load the preview. Close and try again.</span> : <>
            <span className="pointer-fine:hidden">Pinch to zoom. </span>
            <span className="hidden pointer-fine:inline">Scroll to zoom. </span>
            Drag to move or tap to centre.
            <span className="sr-only"> Use plus and minus to zoom, then arrow keys to move.</span>
          </>}
        </p>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Zoom out" className={round} disabled={zoom <= 1} onClick={() => zoomTo(zoom - 0.1)}><Minus size={19} aria-hidden /></button>
          <input type="range" min="1" max="3" step="0.01" value={zoom} aria-label="Zoom" aria-valuetext={`${scale}%`}
            className="crop-zoom h-11 min-w-0 flex-1 cursor-pointer" style={{ "--fill": `${(zoom - 1) * 50}%` } as CSSProperties}
            {...editor.slider} onChange={(event) => zoomTo(event.target.valueAsNumber)} />
          <button type="button" aria-label="Zoom in" className={round} disabled={zoom >= 3} onClick={() => zoomTo(zoom + 0.1)}><Plus size={19} aria-hidden /></button>
          <span className="w-12 text-right text-sm font-extrabold tabular-nums" aria-hidden>{scale}%</span>
        </div>
        <div className="flex items-center justify-between">
          <button type="button" className={tool} disabled={!editor.canUndo} onClick={editor.undo}><Undo2 size={17} aria-hidden />Undo</button>
          <button type="button" className={tool} disabled={!editor.canRedo} onClick={editor.redo}><Redo2 size={17} aria-hidden />Redo</button>
          <button type="button" className={tool} disabled={!editor.canReset} onClick={editor.reset}><RotateCcw size={16} aria-hidden />Reset</button>
        </div>
        <button type="submit" className="photo-button disabled:opacity-50" disabled={!loaded}>
          <Check size={20} strokeWidth={3} aria-hidden />Apply crop
        </button>
      </div>
    </form>
  );
}
