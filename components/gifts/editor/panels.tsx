import { ArrowLeft, ArrowUpNarrowWide, FlipHorizontal2, ImagePlus, Move, PenLine, Rainbow, SlidersHorizontal, SquareDashedMousePointer, WandSparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { PhotoInput } from "@/components/AddPhoto";
import { Waiting } from "@/components/LinkProgress";
import { Adjustments } from "@/components/portrait/ColourTools";
import { FADES, FONTS, LAYOUTS, layoutsFor, MAX_TEXT, widthOf, type Cut, type FontId, type Layer, type PictureLayer, type Side } from "@/lib/giftDesign";
import { firstIdeas, ideasFor, MAX_WORDS, type Idea } from "@/lib/giftIdeas";
import { GIFT_COLOURS, MAX_NAME, type GiftChoice } from "@/lib/gifts";
import { CUTS, SHAPES, STICKERS, type ShapeId } from "@/lib/giftShapes";
import { EFFECTS, neutral, type Tone } from "@/lib/portraitEffects";
import { arrange, inkOn, mainPicture, retext, type Setting } from "../design/arrange";
import { coloursOf, drawLayer, drawSide, isClear, sizeOf } from "../design/draw";
import { makeIdea } from "../design/idea";
import { fontOf } from "../fonts";
import { sideOf } from "../GiftPhoto";
import { COLOURS, Swatches } from "./Swatches";

type Slider = Record<"onPointerDown" | "onPointerUp" | "onPointerCancel" | "onLostPointerCapture" | "onBlur", () => void>;
/** What every panel works with. */
export type Studio = {
  gift: GiftChoice;
  setting: Setting;
  side: Side;
  /** The part that is picked. */
  part?: Layer;
  /** The usual colour of words here. `white`: drawings are printed in white. */
  ink: string;
  white: boolean;
  setSide: (side: Side) => void;
  patch: <L extends Layer>(layer: L, change: Partial<L>) => void;
  add: (layer: NewLayer) => void;
  slider: Slider;
  typing: { onFocus: () => void; onBlur: () => void };
};
export type NewLayer = Layer extends infer L ? (L extends Layer ? Omit<L, "id"> : never) : never;

/** Glass takes white only. */
export const onlyWhite = ({ kind }: GiftChoice) => kind === "glass";

/** What is behind a design: the fabric, the beer in the glass, or white. */
export const behind = ({ kind, colour }: GiftChoice, bare?: boolean) => (kind === "glass" ? "#8a5427" : bare && colour ? GIFT_COLOURS[colour].hex : "#ffffff");

const tile = "group flex flex-none flex-col items-center gap-1 rounded-[15px] p-1.5 text-[12px]/[1.2] font-bold whitespace-nowrap hover:bg-white-hover aria-pressed:bg-chosen";
const button = "flex h-11 flex-1 items-center justify-center gap-2 rounded-[15px] bg-white font-bold whitespace-nowrap shadow-[inset_0_0_0_1px_#14141417] hover:bg-white-hover aria-pressed:bg-chosen aria-pressed:shadow-none";
const wide = `${button} px-3 text-[13.5px]`;
const field = "h-11 w-full min-w-0 flex-1 rounded-[15px] bg-white px-3.5 text-base font-semibold shadow-[inset_0_0_0_1px_#14141417] placeholder:font-medium placeholder:text-ink/50 focus:outline-2 focus:-outline-offset-2 focus:outline-ink";

/** Choices on one line that can be swiped. On the web they go on more lines. */
function Swipe({ label, children, className = "", row }: { label: string; children: ReactNode; className?: string; row?: Ref<HTMLDivElement> }) {
  return <div ref={row} role="group" aria-label={label} className={`swipe flex gap-1.5 px-3 md:flex-wrap md:px-0 ${className}`}>{children}</div>;
}

/** A side of the gift on a button. Of a long print only the front, unless it is about the `whole` of it. */
function MiniSide({ side, whole, studio: { gift, setting: { print, pictures }, white } }: { side: Side; whole?: boolean; studio: Studio }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const long = widthOf(print) / 100;
  useEffect(() => { drawSide(canvas.current!, side, print, pictures, white, true); }, [side, print, pictures, white]);
  const high = long < 1.2 ? 68 : long < 2.5 ? 56 : whole && long > 4 ? 25 : 46;
  return <canvas ref={canvas} width={high * 2.6 * long} height={high * 2.6} className="rounded-[8px] object-cover shadow-[inset_0_0_0_1px_#14141418] [--more:1] md:[--more:1.1] lg:[--more:1.3]"
    style={{ height: `calc(${high}px * var(--more))`, width: `calc(${high * (whole ? long : Math.min(long, 3.1))}px * var(--more))`, background: behind(gift, print.bare) }} />;
}

/** One part of it on a button. */
function MiniLayer({ layer, studio: { setting: { pictures }, white }, size = 52, className }: { layer: Layer; studio: Studio; size?: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(layer);
  useEffect(() => {
    const pen = canvas.current!.getContext("2d")!;
    const { w, h } = sizeOf(layer, pictures);
    const scale = (size * 2 * 0.94) / Math.max(w, h);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, size * 2, size * 2);
    pen.setTransform(scale, 0, 0, scale, size, size);
    drawLayer(pen, { ...layer, r: 0 }, pictures, white, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` says everything about the part
  }, [key, pictures, white, size]);
  return <canvas ref={canvas} width={size * 2} height={size * 2} className={className} style={{ width: size, height: size }} />;
}

export function Layouts({ studio }: { studio: Studio }) {
  const { side, setting, setSide } = studio;
  const all = useMemo(() => layoutsFor(setting.print, !!sideOf(setting.photo)).map((id) => [id, arrange(side, id, setting)] as const), [side, setting]);
  return (
    <Swipe label="Layout">
      {all.map(([id, arranged]) => (
        <button key={id} type="button" className={tile} aria-pressed={side.layout === id && !!side.layers.length} onClick={() => setSide(arranged)}>
          <MiniSide whole side={arranged} studio={studio} />{LAYOUTS[id].name}
        </button>
      ))}
    </Swipe>
  );
}

/** Behind a drawing that gets a shape: without a colour the shape can't be seen. */
const FILL = "#ffe98a";

export function Shapes({ studio, holding, onHold }: { studio: Studio; holding: boolean; onHold: (holding: boolean) => void }) {
  const { part, side, setting, gift, white, patch, slider } = studio;
  const layer = part?.kind === "picture" ? part : mainPicture(side);
  if (!layer) return <Empty>Choose a layout to put your picture here.</Empty>;
  const clear = isClear(setting.pictures[layer.picture]);
  const cutTo = (shape?: Cut): Partial<PictureLayer> => {
    const cut = !!shape && !(shape in FADES);
    return { shape, inside: cut ? layer.inside : undefined, fill: cut && clear && !onlyWhite(gift) ? layer.fill ?? FILL : layer.fill };
  };
  // Light colours can't fade into dark fabric, and a drawing already has soft edges.
  const fades = white || clear || (setting.print.bare && gift.colour && "dark" in GIFT_COLOURS[gift.colour]) ? [] : (Object.keys(FADES) as (keyof typeof FADES)[]);
  const { zoom = 1 } = layer.inside ?? {};
  const cut = !!layer.shape && !(layer.shape in FADES);
  return (
    <>
      <Swipe label="Shape">
        {([undefined, ...CUTS, ...fades] as (Cut | undefined)[]).map((shape) => (
          <button key={shape ?? "none"} type="button" className={tile} aria-pressed={layer.shape === shape} onClick={() => { onHold(false); patch(layer, cutTo(shape)); }}>
            <MiniLayer layer={{ ...layer, ...cutTo(shape) }} studio={studio} className={studio.ink === "#ffffff" ? "rounded-lg bg-ink/60" : ""} />
            {!shape ? "Whole" : shape in FADES ? FADES[shape as keyof typeof FADES] : SHAPES[shape as ShapeId].name}
          </button>
        ))}
      </Swipe>
      {/* Its place is kept, so nothing moves when a shape is chosen. */}
      <div className={`flex items-center gap-3 px-4 md:px-0 ${cut ? "" : "invisible"}`}>
        <button type="button" className={`${wide} flex-none`} aria-pressed={holding} onClick={() => onHold(!holding)}><Move size={17} aria-hidden />Move inside</button>
        <Range label="Zoom" value={zoom} min={1} max={4} step={0.01} text={`${Math.round(zoom * 100)}%`} slider={slider}
          onChange={(zoom) => patch(layer, { inside: { x: 0.5, y: 0.5, ...layer.inside, zoom } })} />
      </div>
    </>
  );
}

const Empty = ({ children }: { children: ReactNode }) => <p className="grid h-full place-items-center px-6 text-center text-[14px] text-ink/70 md:h-auto md:pt-6">{children}</p>;

function Range({ label, value, min, max, step = 1, text, slider, onChange }: { label: string; value: number; min: number; max: number; step?: number; text: string; slider: Slider; onChange: (value: number) => void }) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-2 text-[13px] font-bold">
      <span className="min-w-9 flex-none">{label}</span>
      <input type="range" min={min} max={max} step={step} value={Math.min(max, Math.max(min, value))} aria-label={label} aria-valuetext={text} className="crop-zoom h-11 min-w-0 flex-1 cursor-pointer"
        style={{ "--fill": `${(100 * (Math.min(max, Math.max(min, value)) - min)) / (max - min)}%` } as CSSProperties} {...slider} onChange={(event) => onChange(event.target.valueAsNumber)} />
    </label>
  );
}

export function Words({ studio, onAdd }: { studio: Studio; onAdd: (text: string, font: FontId) => void }) {
  const { part, patch, side: { layout }, setting: { print }, typing } = studio;
  const layer = part?.kind === "text" ? part : undefined;
  const [font, setFont] = useState<FontId>("hand");
  const chosen = layer?.font ?? font;
  return (
    <>
      <div className="flex gap-1.5 px-4 md:px-0">
        <input value={layer?.text ?? ""} maxLength={layer?.name ? MAX_NAME : MAX_TEXT} placeholder="Type a name or a few words" aria-label="Words" autoComplete="off" enterKeyHint="done" className={field} {...typing}
          onChange={({ target: { value } }) => (layer ? patch(layer, retext(layer, { text: value }, layout, print)) : onAdd(value, font))}
          onKeyDown={(event) => {
            // Enter only puts the keyboard away: it would close the editor.
            if (event.key !== "Enter") return;
            event.preventDefault();
            event.currentTarget.blur();
          }} />
        <button type="button" className={`${wide} flex-none disabled:text-ink/45`} aria-pressed={!!layer?.arch} disabled={!layer} onClick={() => layer && patch(layer, retext(layer, { arch: !layer.arch || undefined }, layout, print))}>
          <Rainbow size={18} aria-hidden />Curve
        </button>
      </div>
      <div role="group" aria-label="Font" className="grid grid-cols-4 gap-1.5 px-4 md:px-0">
        {(Object.keys(FONTS) as FontId[]).map((id) => (
          <button key={id} type="button" aria-label={FONTS[id]} aria-pressed={id === chosen} onClick={() => {
            setFont(id);
            if (layer) patch(layer, retext(layer, { font: id }, layout, print));
          }} className={`${button} overflow-hidden px-1 text-[18px]`} style={styleOf(id)}>{id === "toy" ? "ABC" : "Abc"}</button>
        ))}
      </div>
      {!onlyWhite(studio.gift) && <Swatches label="Colour of the words" colours={COLOURS} value={layer?.colour} onPick={(colour) => layer && colour && patch(layer, { colour })} />}
    </>
  );
}
const styleOf = (font: FontId): CSSProperties => {
  const [fontWeight, fontFamily] = fontOf(font);
  return { fontWeight, fontFamily };
};

/** Something of their own: a drawing, a photo of a favourite thing, or a little picture. */
export function Touch({ studio, onDraw, onPhoto, more }: { studio: Studio; onDraw: () => void; onPhoto: (file?: File) => void; more: boolean }) {
  const { gift, ink, add, part, patch } = studio;
  const colour = onlyWhite(gift) ? "#ffffff" : ink === "#ffffff" ? "#ffd60a" : "#e5262e";
  return (
    <>
      <div className="flex gap-1.5 px-4 md:px-0">
        <button type="button" className={wide} onClick={onDraw}><PenLine size={18} aria-hidden />Draw or sign</button>
        <label className={`${wide} relative has-focus-visible:outline-3 has-focus-visible:outline-toy-blue ${more ? "cursor-pointer" : "pointer-events-none opacity-45"}`}>
          <ImagePlus size={18} aria-hidden />Add a photo<PhotoInput onFile={onPhoto} />
        </label>
      </div>
      <Swipe label="Little pictures">
        {STICKERS.map((sticker) => {
          const chosen = part?.kind === "sticker" && part.sticker === sticker;
          const shown = part?.kind === "sticker" ? part.colour : colour;
          return (
            <button key={sticker} type="button" className={tile} aria-pressed={chosen}
              onClick={() => (part?.kind === "sticker" ? patch(part, { sticker }) : add({ kind: "sticker", sticker, colour, x: 0, y: 0, w: 22, r: 0 }))}>
              <MiniLayer layer={{ kind: "sticker", id: 0, sticker, colour: shown, x: 0, y: 0, w: 22, r: 0 }} studio={studio} size={44} className={shown === "#ffffff" ? "rounded-lg bg-ink/60" : ""} />{SHAPES[sticker].name}
            </button>
          );
        })}
      </Swipe>
    </>
  );
}

/** The colour of whatever is picked, and the one behind everything. */
export function Colours({ studio, onBlend }: { studio: Studio; onBlend: boolean }) {
  const { side, part, setting, patch, setSide, gift, typing } = studio;
  const { print, pictures } = setting;
  const mine = useMemo(() => coloursOf(pictures[0]), [pictures]);
  const colours = [...COLOURS.slice(0, 2), ...mine, ...COLOURS.slice(2)];
  const picture = part?.kind === "picture" ? part : undefined;
  const cut = !!picture?.shape && !(picture.shape in FADES);
  const outlined = !onlyWhite(gift) && (picture ? cut || isClear(pictures[picture.picture]) : part?.kind === "text" || part?.kind === "sticker");
  const parts = [
    part && !picture && { id: "colour", name: part.kind === "text" ? "Words" : part.kind === "ink" ? "Drawing" : "Colour" },
    cut && isClear(pictures[picture!.picture]) && { id: "fill", name: "In the shape" },
    outlined && { id: "outline", name: "Outline" },
    !print.bare && { id: "back", name: "Background" },
  ].filter((option) => !!option);
  const [wanted, setWanted] = useState("");
  const current = parts.find(({ id }) => id === wanted)?.id ?? parts[0]?.id;
  if (!current) return <Empty>Tap words, a drawing or a little picture to change its colour.</Empty>;
  const value = current === "back" ? side.back : (part as Partial<Record<string, unknown>> | undefined)?.[current] as string | undefined;
  return (
    <>
      <div role="group" aria-label="What to colour" className="flex gap-1.5 px-4 md:px-0">
        {parts.map(({ id, name }) => <button key={id} type="button" className={wide} aria-pressed={id === current} onClick={() => setWanted(id)}>{name}</button>)}
      </div>
      {current === "back" && onBlend && (
        <div className="px-4 md:px-0"><button type="button" className={`${wide} w-full`} aria-pressed={side.back === "blend"} onClick={() => setSide({ ...side, back: side.back === "blend" ? undefined : "blend" })}>Blend with the picture</button></div>
      )}
      <Swatches key={current} label="Colour" colours={colours} value={value} none={current === "back" ? "No background" : current === "outline" ? "No outline" : undefined} free={typing}
        onPick={(colour) => (current === "back" ? setSide({ ...side, back: colour }) : part && patch(part, { [current]: colour }))} />
    </>
  );
}

export function Looks({ studio }: { studio: Studio }) {
  const { part, side, patch, slider } = studio;
  const [adjusting, setAdjusting] = useState(false);
  const layer = part?.kind === "picture" ? part : mainPicture(side);
  if (!layer) return <Empty>Choose a layout to put your picture here.</Empty>;
  const { tone = {} } = layer;
  const change = (next: Tone) => patch(layer, { tone: { ...tone, ...next } });
  const on = !!tone.effect && tone.effect !== "Original";
  if (adjusting) return (
    <div className="flex items-start gap-1 px-2 md:px-0">
      <button type="button" aria-label="Back to effects" className="grid size-11 flex-none place-items-center rounded-full hover:bg-cream-deep" onClick={() => setAdjusting(false)}><ArrowLeft size={20} aria-hidden /></button>
      <div className="min-w-0 flex-1 pr-2">
        <Adjustments editor={{ crop: { x: 0.5, y: 0.5, zoom: 1, finish: "black", ...neutral, ...tone }, change: ({ brightness = tone.brightness, contrast = tone.contrast, saturation = tone.saturation }) => change({ brightness, contrast, saturation }), slider }} />
      </div>
    </div>
  );
  return (
    <>
      <Swipe label="Photo effects">
        {EFFECTS.map((effect) => (
          <button key={effect} type="button" className={tile} aria-pressed={effect === (tone.effect ?? "Original")} onClick={() => change({ effect, strength: 100 })}>
            <MiniLayer layer={{ ...layer, shape: undefined, outline: undefined, tone: { ...tone, effect, strength: 100 } }} studio={studio} className={studio.white && layer.drawn ? "rounded-lg bg-ink/60" : ""} />{effect}
          </button>
        ))}
        <button type="button" className={tile} onClick={() => setAdjusting(true)}><span className="grid size-[52px] place-items-center rounded-xl bg-white"><SlidersHorizontal size={21} aria-hidden /></span>Adjust</button>
      </Swipe>
      <div className={`px-4 md:px-0 ${on ? "" : "invisible"}`}>
        <Range label="Strength" value={tone.strength ?? 100} min={0} max={100} text={`${tone.strength ?? 100}%`} slider={slider} onChange={(strength) => change({ strength })} />
      </div>
    </>
  );
}

/** For who wants to be exact. */
export function More({ studio, onCentre, onBack }: { studio: Studio; onCentre: () => void; onBack: () => void }) {
  const { part, patch, slider, setting } = studio;
  if (!part) return <Empty>Tap something on the design first.</Empty>;
  const most = widthOf(setting.print) * 1.4;
  const turned = Math.round(((((part.r + 180) % 360) + 360) % 360) - 180);
  return (
    <>
      <div className="grid px-4 md:px-0">
        {/* Small sizes need the most room on the slider. */}
        <Range label="Size" value={Math.sqrt(part.w / most) * 100} min={14} max={100} step={0.5} text={`${Math.round(part.w)}`} slider={slider} onChange={(value) => patch(part, { w: (value / 100) ** 2 * most })} />
        <Range label="Turn" value={turned} min={-180} max={180} text={`${turned}°`} slider={slider} onChange={(r) => patch(part, { r: Math.abs(r) < 4 ? 0 : r })} />
      </div>
      <div className="flex gap-1.5 px-4 md:px-0">
        <button type="button" className={wide} onClick={onCentre}><SquareDashedMousePointer size={17} aria-hidden />Centre</button>
        {part.kind === "picture" && <button type="button" className={wide} aria-pressed={!!part.flip} onClick={() => patch(part, { flip: !part.flip || undefined })}><FlipHorizontal2 size={17} aria-hidden />Flip</button>}
        <button type="button" className={wide} onClick={onBack}><ArrowUpNarrowWide size={17} className="rotate-180" aria-hidden />To the back</button>
      </div>
    </>
  );
}

/** "Make it for me": a few words about someone, and ready designs with their picture to start from. */
export function Ideas({ studio, name, words, onWords, ideas, onIdeas, onPick }: {
  studio: Studio; name: string; words: string; onWords: (words: string) => void;
  /** What the words became. Kept by the editor, so they are still here after a look at another tool. */
  ideas?: readonly Idea[]; onIdeas: (ideas: readonly Idea[]) => void; onPick: (side: Side) => void;
}) {
  const { setting, side, white, gift } = studio;
  // As it was when this opened, so a choice doesn't change the other designs.
  const [layout] = useState(side.layout);
  const [chosen, setChosen] = useState<Side>();
  const [busy, setBusy] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const only = onlyWhite(gift);
  // Of the gift itself: a design comes with its own colour behind it.
  const ink = inkOn(setting.photo, gift.colour);
  const dark = ink === "#ffffff";
  const sides = useMemo(() => (ideas ?? firstIdeas(name)).map((idea) => makeIdea(idea, setting, { ink, layout, name, white: only, dark })), [ideas, name, setting, ink, layout, only, dark]);
  const ask = async () => {
    if (busy || !words.trim()) return;
    setBusy(true);
    const next = await ideasFor(words.trim(), name, gift.kind);
    onIdeas(next);
    setChosen(undefined);
    setBusy(false);
    row.current?.scrollTo({ left: 0 });
  };
  return (
    <>
      <div className="flex gap-1.5 px-4 md:px-0">
        <input value={words} maxLength={MAX_WORDS} placeholder="Loves tennis, turns 5…" aria-label="A few words about them" autoComplete="off" enterKeyHint="go" className={field} onChange={(event) => onWords(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            event.currentTarget.blur();
            ask();
          }} />
        <button type="button" className={`${wide} flex-none disabled:text-ink/45`} disabled={!words.trim()} aria-busy={busy} onClick={ask}><Waiting busy={busy}><WandSparkles size={17} /></Waiting>Make it</button>
        <p role="status" className="sr-only">{busy ? "Making your designs" : ideas ? "Your designs are ready" : ""}</p>
      </div>
      <Swipe label="Ready designs" row={row} className={`transition-opacity duration-150 ${busy ? "opacity-45" : ""}`}>
        {sides.map((idea, i) => (
          <button key={i} type="button" className={tile} aria-label={`Design ${i + 1}`} aria-pressed={idea === chosen} onClick={() => { setChosen(idea); onPick(idea); }}><MiniSide side={idea} studio={{ ...studio, white }} /></button>
        ))}
      </Swipe>
    </>
  );
}
