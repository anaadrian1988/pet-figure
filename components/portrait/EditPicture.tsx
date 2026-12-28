import { Blend, Check, Columns2, Crop as CropIcon, Frame, Maximize, Pencil, Scan, SlidersHorizontal, Minus, Plus, Redo2, RotateCcw, Undo2, X } from "lucide-react";
import { useId, useRef, useState, type CSSProperties } from "react";
import { BORDERS, centered, cropPicture, photoStyle } from "@/lib/portraitPictures";
import { PRODUCTS, TILE_SIZE } from "@/lib/portraitOptions";
import ProductView from "./ProductView";
import { FRAMES, SaveGift, type ChoiceProps, type SaveProps } from "./choices";
import { PortraitDialog } from "./PortraitDialog";
import { Adjustments, Effects } from "./ColourTools";
import { useCrop } from "./useCrop";
import "./EditPicture.css";

type Props = Pick<ChoiceProps, "options" | "change" | "save"> & {
  src: string; index: number; tile?: string; cart?: Omit<SaveProps, "onSave">;
};

export default function EditPicture(props: Props) {
  return (
    <PortraitDialog editor title={props.tile ?? "Edit portrait"}
      label={<><Pencil size={17} aria-hidden /><span className={props.tile ? "sr-only" : ""}>Edit<span className="sr-only"> {props.tile ?? "portrait"}</span></span></>}
      className={`absolute flex h-11 items-center gap-2 bg-white text-[14px] font-bold text-ink shadow-sm hover:bg-cream-deep ${props.tile ? "bottom-0 right-[calc((100%-140px)/2)] w-11 justify-center rounded-[14px] scroll-mb-[204px]" : "bottom-3 left-3 rounded-full px-4"}`}>
      <CropForm {...props} />
    </PortraitDialog>
  );
}

const round = "grid size-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_1px_4px_#14141415,inset_0_0_0_1px_#14141412] enabled:hover:bg-cream-deep disabled:text-ink/35";
const choice = "flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-1 text-[13px] font-bold shadow-[inset_0_0_0_1px_#14141420] hover:bg-cream-deep aria-pressed:shadow-[inset_0_0_0_2px_var(--color-ink)]";
const tools = { Crop: CropIcon, Frame, Effects: Blend, Adjust: SlidersHorizontal };
type Tool = keyof typeof tools;

/** All changes are local to the dialog until Done or Save to cart. Start every edit from the first preview. */
function CropForm({ src, options, change, index, tile, cart, save }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const help = useId();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tool, setTool] = useState<Tool>("Crop");
  const { frame, ...editor } = useCrop(options, index, !!tile);
  const [before, setBefore] = useState(false);
  const { moving, zoomTo } = editor;
  const { finish, ...crop } = editor.crop;
  const { zoom, fit, border } = crop;
  const square = !!tile || options.product === "tile";
  const framed = square || options.product === "print";
  const scale = Math.round(zoom * 100);
  const gift = PRODUCTS.find((gift) => gift.id === options.product)!;
  const format = square ? `Wall tile · ${TILE_SIZE} cm` : gift.id === "print" ? `Framed print · ${options.printSize} cm` : gift.name;

  function selection() {
    const edits = { ...options.edits };
    if (!editor.canReset) delete edits[index];
    else edits[index] = { crop, src: cropPicture(image.current!, crop) };
    return { ...options, edits, frame: finish };
  }

  function saveFromEditor() {
    const dialog = image.current?.closest("dialog");
    if (!dialog || !loaded) return;
    const pending = selection();
    save(pending, () => {
      // A cached page can keep an invisible modal active over the cart.
      change(pending);
      dialog.close("saved");
    });
  }

  return (
    <form method="dialog" className="crop-form" onPointerDownCapture={(event) => {
      if (!(event.target as Element).closest("[data-compare]")) setBefore(false);
    }} onKeyDown={(event) => {
      if (!(event.target as Element).closest("[data-compare]")) setBefore(false);
      editor.onKeyDown(event);
    }} onSubmit={(event) => {
      if (!loaded || !image.current || cart?.adding) return event.preventDefault();
      change(selection());
    }}>
      <header className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-[clamp(14px,4.2vw,20px)] leading-tight md:text-[21px]">{tile ?? "Edit portrait"}</h2>
          <p className="mt-1 text-xs font-semibold text-ink/70">{format}</p>
        </div>
        <div className="flex items-center gap-0.5">
          <button type="button" aria-label="Undo" title="Undo" className={round} disabled={!editor.canUndo} onClick={editor.undo}><Undo2 size={18} aria-hidden /></button>
          <button type="button" aria-label="Redo" title="Redo" className={round} disabled={!editor.canRedo} onClick={editor.redo}><Redo2 size={18} aria-hidden /></button>
        </div>
        <button type="button" className={round} aria-label="Close" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
          <X size={20} aria-hidden />
        </button>
      </header>

      <div className="crop-stage">
        <ProductView options={{ ...options, frame: before ? options.frame : finish }} crop={before ? centered : crop} tile={!!tile} src={src}>
          <span ref={frame} {...editor.pointers} tabIndex={0} role="group" aria-label="Position photo" aria-describedby={tool === "Crop" ? help : undefined}
            className="crop-window bg-white touch-none select-none focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-toy-blue"
            data-moving={moving && tool === "Crop"} data-zoomed={zoom > 1}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the local preview is also the canvas source */}
            <img ref={image} alt="Crop preview" src={src} draggable={false} onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
              className="pointer-events-none size-full" style={photoStyle(before ? centered : crop)} />
            <span aria-hidden className="crop-guides" />
          </span>
        </ProductView>
      </div>

      <div className="crop-controls">
        <div role="group" aria-label="Editing tools" className="flex rounded-2xl bg-[#eee8dd] p-1">
          {(Object.keys(tools) as Tool[]).map((name) => {
            if (name === "Frame" && !framed) return null;
            const Icon = tools[name];
            return (
              <button key={name} type="button" aria-pressed={name === tool} onClick={() => setTool(name)}
                className="flex min-h-11 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-bold text-ink/75 hover:text-ink aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm">
                <Icon size={18} aria-hidden />{name}
              </button>
            );
          })}
        </div>
        <div className="edit-panel">
          {tool === "Effects" && <Effects src={src} editor={editor} />}
          {tool === "Adjust" && <Adjustments editor={editor} />}
          {tool === "Crop" && <>
            <p id={help} className="text-center text-[13px] font-medium text-ink/75 md:text-left md:text-sm">
              {failed ? <span role="alert">Couldn’t load the preview. Close and try again.</span> : <>
                <span className="pointer-fine:hidden">Pinch to zoom. </span>
                <span className="hidden pointer-fine:inline">Scroll to zoom. </span>
                Drag or tap to centre.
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
            <div className="flex gap-2" role="group" aria-label="Image placement">
              <button type="button" className={choice} aria-pressed={!fit} onClick={() => editor.change({ ...centered, fit: false })}><Maximize size={16} aria-hidden />Fill</button>
              <button type="button" className={choice} aria-pressed={fit} onClick={() => editor.change({ ...centered, fit: true })}><Scan size={16} aria-hidden />Fit photo</button>
            </div>
          </>}
          {tool === "Frame" && <>
            <div role="group" aria-label="Frame finish">
              <p className="mb-1 text-[13px] font-bold">Frame finish{tile && " · all tiles"}</p>
              <div className="flex gap-2">
                {(["black", "white", "oak"] as const).map((colour) => square && colour === "oak" ? null : (
                  <button key={colour} type="button" className={choice} aria-pressed={finish === colour} onClick={() => editor.change({ finish: colour })}>
                    <span className={`frame-${colour} size-5 rounded-full bg-(--frame) shadow-[inset_0_0_0_1px_#14141424]`} />{FRAMES[colour].name}
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="White border">
              <p className="mb-1 text-[13px] font-bold">White border{tile && " · this tile"}</p>
              <div className="flex gap-2">
                {(Object.keys(BORDERS) as (keyof typeof BORDERS)[]).map((name) => (
                  <button key={name} type="button" className={choice} aria-pressed={border === name} onClick={() => editor.change({ border: name })}>
                    <span className="grid size-5 place-items-center border border-ink/60 bg-white">
                      <span className="block bg-ink/65" style={{ width: 18 - 100 * BORDERS[name], height: 18 - 100 * BORDERS[name] }} />
                    </span>{name}
                  </button>
                ))}
              </div>
            </div>
          </>}
        </div>
        <div className="grid gap-1 md:gap-3">
          <div className="flex items-center gap-2">
            <button type="button" data-compare aria-pressed={before} disabled={!editor.canReset} onClick={() => setBefore(!before)}
              className="flex min-h-11 items-center gap-1 rounded-xl px-1.5 text-[13px] font-bold disabled:text-ink/50 aria-pressed:bg-ink aria-pressed:text-white">
              <Columns2 size={16} aria-hidden />Before
            </button>
            <button type="button" className="flex min-h-11 items-center gap-1 px-1.5 text-[13px] font-bold disabled:text-ink/50" disabled={!editor.canReset} onClick={editor.reset}><RotateCcw size={16} aria-hidden />Reset</button>
            <button type="submit" className={`${choice} ml-auto max-w-[130px] disabled:opacity-50`} disabled={!loaded || cart?.adding}>
              <Check size={20} strokeWidth={3} aria-hidden />Done
            </button>
          </div>
          {cart && <SaveGift {...cart} loading={!loaded} onSave={saveFromEditor} />}
        </div>
      </div>
    </form>
  );
}
