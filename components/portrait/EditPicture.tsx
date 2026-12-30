import { Blend, Columns2, Crop as CropIcon, Frame, Pencil, SlidersHorizontal, Minus, Plus, Redo2, RotateCcw, Undo2, X } from "lucide-react";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { defaults } from "@/lib/portraitOptions";
import { BORDERS, centered, cropPicture, photoStyle, type Crop } from "@/lib/portraitPictures";
import ProductView, { coverRatio } from "./ProductView";
import { FRAMES, SaveGift, type ChoiceProps, type SaveProps } from "./choices";
import { PortraitDialog } from "./PortraitDialog";
import { Adjustments, Effects } from "./ColourTools";
import { useCrop } from "./useCrop";
import "./EditPicture.css";

type Props = Pick<ChoiceProps, "options" | "change" | "save"> & {
  src: string; index: number; tile?: string; cart?: Omit<SaveProps, "onSave">;
  /** A gift that isn't a portrait on a wall: its own view around the picture. The whole picture shows on it to begin with. */
  gift?: { ratio: number; crop?: Crop; filter?: string; view: (picture: ReactNode) => ReactNode; onDone: (crop?: Crop) => void };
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

/** The same editor for a gift of components/gifts, inside its own window. */
export function EditGift({ src, ...gift }: { src: string } & NonNullable<Props["gift"]>) {
  return <CropForm src={src} index={0} options={{ ...defaults, product: "digital" }} change={() => {}} save={() => {}} gift={gift} />;
}

const icon = "grid size-11 shrink-0 place-items-center rounded-full enabled:hover:bg-cream-deep disabled:text-ink/35";
const choice = "flex h-[clamp(44px,6.2dvh,52px)] flex-1 items-center justify-center gap-2 rounded-[18px] bg-white px-1 text-[13.5px] font-bold hover:bg-white-hover aria-pressed:bg-chosen";
/** Beside the picture, so nothing covers the part being cropped. */
const beside = "group absolute bottom-3 flex w-[50px] flex-col items-center gap-1 text-[12px]/[1.2] font-bold disabled:text-ink/45 md:bottom-5";
const besideIcon = "grid size-11 place-items-center rounded-full bg-white group-enabled:group-hover:bg-white-hover group-aria-pressed:bg-ink group-aria-pressed:text-white";
/** A pack edits one tile at a time, but all its frames match. */
const scope = "mb-1 text-[12.5px]/[1.3] font-semibold text-ink/70";
const tools = { Crop: CropIcon, Frame, Effects: Blend, Adjust: SlidersHorizontal };
type Tool = keyof typeof tools;

/** All changes are local to the dialog until Done or Save to cart. Start every edit from the first preview. */
function CropForm({ src, options, change, index, tile, cart, save, gift }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const help = useId();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tool, setTool] = useState<Tool>("Crop");
  const { frame, ...editor } = useCrop({
    start: { fit: !!gift, finish: options.frame },
    edited: gift ? gift.crop : options.edits[index]?.crop,
    ratioOf: (border) => gift?.ratio ?? coverRatio(options, !!tile, border),
  });
  const [before, setBefore] = useState(false);
  const { moving, zoomTo } = editor;
  const { finish, ...crop } = editor.crop;
  const { zoom, fit, border } = crop;
  const square = !!tile || options.product === "tile";
  const framed = square || options.product === "print";
  const scale = Math.round(zoom * 100);
  const shown = before ? { ...centered, fit: !!gift } : crop;
  const look = photoStyle(shown);
  const picture = (
    <span ref={frame} {...editor.pointers} tabIndex={0} role="group" aria-label="Position photo" aria-describedby={tool === "Crop" ? help : undefined}
      className={`crop-window ${gift ? "" : "bg-white"} touch-none select-none focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-toy-blue`}
      data-moving={moving && tool === "Crop"} data-zoomed={zoom > 1}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the local preview is also the canvas source */}
      <img ref={image} alt="Crop preview" src={src} draggable={false} onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
        className="pointer-events-none size-full" style={gift?.filter ? { ...look, filter: `${look.filter === "none" ? "" : look.filter} ${gift.filter}` } : look} />
      <span aria-hidden className="crop-guides" />
    </span>
  );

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
      if (gift) gift.onDone(editor.canReset ? crop : undefined);
      else change(selection());
    }}>
      <div className="crop-bar">
        <button type="button" className={icon} aria-label="Close without saving" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
          <X size={23} aria-hidden />
        </button>
        <div className="flex justify-center gap-2.5">
          <button type="button" aria-label="Undo" title="Undo" className={icon} disabled={!editor.canUndo} onClick={editor.undo}><Undo2 size={21} aria-hidden /></button>
          <button type="button" aria-label="Redo" title="Redo" className={icon} disabled={!editor.canRedo} onClick={editor.redo}><Redo2 size={21} aria-hidden /></button>
        </div>
        <button type="submit" disabled={!loaded || cart?.adding}
          className="h-11 justify-self-end rounded-full px-3 text-[16px] font-extrabold enabled:hover:bg-cream-deep disabled:opacity-50">Done</button>
      </div>

      <div className="crop-stage">
        {gift ? gift.view(picture) : (
          <ProductView options={{ ...options, frame: before ? options.frame : finish }} crop={shown} tile={!!tile} src={src}>{picture}</ProductView>
        )}
        <button type="button" data-compare aria-pressed={before} disabled={!editor.canReset} onClick={() => setBefore(!before)} className={`${beside} left-1 md:left-4`}>
          <span className={besideIcon}><Columns2 size={18} aria-hidden /></span>Before
        </button>
        <button type="button" disabled={!editor.canReset} onClick={editor.reset} className={`${beside} right-1 md:right-4`}>
          <span className={besideIcon}><RotateCcw size={18} aria-hidden /></span>Reset
        </button>
      </div>

      <div className="crop-controls">
        <h2 className="crop-title">{tile ?? (gift ? "Edit picture" : "Edit portrait")}</h2>
        <div role="group" aria-label="Editing tools" className="grid h-[clamp(54px,7.6dvh,66px)] auto-cols-fr grid-flow-col shadow-[inset_0_-1px_0_#1414141f]">
          {(Object.keys(tools) as Tool[]).map((name) => {
            if (name === "Frame" && !framed) return null;
            const Icon = tools[name];
            return (
              <button key={name} type="button" aria-pressed={name === tool} onClick={() => setTool(name)}
                className="flex flex-col items-center justify-center gap-1 text-[13px]/[1.2] font-bold hover:text-toy-red aria-pressed:text-ink aria-pressed:shadow-[inset_0_-3px_0_var(--color-toy-red)]">
                <Icon size={21} strokeWidth={1.8} aria-hidden />{name}
              </button>
            );
          })}
        </div>
        <div className="edit-panel">
          {tool === "Effects" && <Effects src={src} editor={editor} />}
          {tool === "Adjust" && <Adjustments editor={editor} />}
          {tool === "Crop" && <>
            <p id={help} className="text-center text-[14px]/[1.4] text-ink/70">
              {failed ? <span role="alert">Couldn’t load the preview. Close and try again.</span> : <>
                Drag the picture to move it. <span className="pointer-fine:hidden">Pinch to zoom.</span>
                <span className="hidden pointer-fine:inline">Scroll to zoom.</span>
                <span className="sr-only"> Use plus and minus to zoom, then arrow keys to move.</span>
              </>}
            </p>
            <div className="flex items-center gap-1">
              <button type="button" aria-label="Zoom out" className={`${icon} -ml-2`} disabled={zoom <= 1} onClick={() => zoomTo(zoom - 0.1)}><Minus size={20} aria-hidden /></button>
              <input type="range" min="1" max="3" step="0.01" value={zoom} aria-label="Zoom" aria-valuetext={`${scale}%`}
                className="crop-zoom h-11 min-w-0 flex-1 cursor-pointer" style={{ "--fill": `${(zoom - 1) * 50}%` } as CSSProperties}
                {...editor.slider} onChange={(event) => zoomTo(event.target.valueAsNumber)} />
              <button type="button" aria-label="Zoom in" className={`${icon} -mr-2`} disabled={zoom >= 3} onClick={() => zoomTo(zoom + 0.1)}><Plus size={20} aria-hidden /></button>
            </div>
            {!gift && <div className="flex gap-2" role="group" aria-label="Image placement">
              <button type="button" className={choice} aria-pressed={!fit} onClick={() => editor.change({ ...centered, fit: false })}>Fill</button>
              <button type="button" className={choice} aria-pressed={fit} onClick={() => editor.change({ ...centered, fit: true })}>Fit photo</button>
            </div>}
          </>}
          {tool === "Frame" && <>
            <div role="group" aria-label="Frame colour">
              {tile && <p className={scope}>Frame, all tiles</p>}
              <div className="flex gap-2">
                {(["black", "white", "oak"] as const).map((colour) => square && colour === "oak" ? null : (
                  <button key={colour} type="button" className={choice} aria-pressed={finish === colour} onClick={() => editor.change({ finish: colour })}>
                    <span className="size-[22px] rounded-full shadow-[inset_0_0_0_1px_#14141433]" style={{ background: FRAMES[colour].colour }} />{FRAMES[colour].name}
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="White border">
              {tile && <p className={scope}>White border, this tile</p>}
              <div className="flex gap-2">
                {(Object.keys(BORDERS) as (keyof typeof BORDERS)[]).map((name) => (
                  <button key={name} type="button" className={choice} aria-pressed={border === name} onClick={() => editor.change({ border: name })}>
                    {name === "None" ? "No border" : name}
                  </button>
                ))}
              </div>
            </div>
          </>}
        </div>
        {cart && <SaveGift {...cart} loading={!loaded} onSave={saveFromEditor} />}
      </div>
    </form>
  );
}
