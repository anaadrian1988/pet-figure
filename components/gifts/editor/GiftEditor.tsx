"use client";

import { ArrowUpNarrowWide, Blend, Brush, ChevronLeft, ChevronRight, Copy, Heart, LayoutGrid, LoaderCircle, Palette, Redo2, RotateCcw, SlidersHorizontal, Trash2, Type, Undo2, WandSparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { openImage } from "@/lib/findFaces";
import { FONTS, layoutOf, MAX_ADDED, MAX_LAYERS, nameOf, quarterOf, widthOf, type Design, type FontId, type Layer, type PictureLayer, type Side } from "@/lib/giftDesign";
import type { Idea } from "@/lib/giftIdeas";
import { printOf } from "@/lib/giftPrints";
import { SHAPES } from "@/lib/giftShapes";
import { getGift, getModel, PENCIL, type GiftChoice } from "@/lib/gifts";
import { photoProblem } from "@/lib/photoFile";
import { inkOn, lineFor, mainPicture, nextId, roomAt, startDesign, type Setting } from "../design/arrange";
import { canvasOf, fontsReady, isClear, isDark, sizeOf, textWidth, type Pictures } from "../design/draw";
import { fontOf } from "../fonts";
import GiftPhoto, { photoRatio, printArea, printsWhite, sideOf, startOf } from "../GiftPhoto";
import type { Placed } from "./Board";
import { Easel } from "./Easel";
import { behind, Colours, Ideas, Layouts, Looks, More, onlyWhite, Shapes, Touch, Words, type NewLayer, type Studio } from "./panels";
import SignPad from "./SignPad";
import { COLOURS } from "./Swatches";
import { useDesign } from "./useDesign";
import "@/components/portrait/EditPicture.css";
import "./GiftEditor.css";

type Props = {
  gift: GiftChoice;
  /** The gift's picture, then the ones that were added before. */
  sources: readonly string[];
  onDone: (made: { design: Design; sources: readonly string[]; name: string }) => void;
};

const icon = "grid size-11 shrink-0 place-items-center rounded-full enabled:hover:bg-cream-deep disabled:text-ink/35";
const round = "grid size-11 place-items-center rounded-full bg-white shadow-sm hover:bg-white-hover";
const closeWindow = (from: Element) => from.closest("dialog")?.close();

/** The editor for every gift: Edit opens it over the page. It is loaded then, not before. */
export default function GiftEditor(props: Props) {
  const [pictures, setPictures] = useState<Pictures>();
  const [failed, setFailed] = useState(false);
  const { sources } = props;
  useEffect(() => {
    let current = true;
    const fonts = (Object.keys(FONTS) as FontId[]).map((font) => {
      const [weight, family] = fontOf(font);
      return document.fonts.load(`${weight} 40px ${family}`).catch(() => []);
    });
    Promise.all([Promise.all(sources.map(openImage)), ...fonts])
      .then(([images]) => { if (current) setPictures(images as Pictures); }, () => { if (current) setFailed(true); });
    return () => { current = false; };
    // Once: the window opens with the pictures it was given.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (pictures) return <Editor {...props} opened={pictures} />;
  return (
    <div className="gift-editor">
      <div className="crop-bar"><button type="button" className={icon} aria-label="Close without saving" onClick={(event) => closeWindow(event.currentTarget)}><X size={23} aria-hidden /></button></div>
      <div className="editor-stage grid place-items-center">
        {failed ? <p role="alert" className="px-8 text-center font-semibold">Couldn’t open your picture. Close this and try again.</p> : <LoaderCircle role="status" aria-label="Opening the editor" size={30} className="animate-spin text-ink/60" />}
      </div>
    </div>
  );
}

const TABS = [["layout", "Layout", LayoutGrid], ["shape", "Shape", Heart], ["text", "Text", Type], ["touch", "Your touch", Brush], ["colour", "Colour", Palette], ["effects", "Effects", Blend]] as const;
type Tab = (typeof TABS)[number][0] | "more" | "ideas";
type Face = "front" | "reverse";
const EMPTY: Side = { layout: "centre", layers: [] };

/** A photo that was added, small enough to keep in the browser. A clear background stays clear. */
async function smaller(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = await openImage(url);
    const scale = Math.min(1, 800 / Math.max(image.naturalWidth, image.naturalHeight));
    const [canvas, pen] = canvasOf(image.naturalWidth * scale, image.naturalHeight * scale);
    pen.imageSmoothingQuality = "high";
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    return isClear(image) ? canvas.toDataURL("image/webp", 0.86) : canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Only the pictures that are still used, so nothing else is kept in the browser. */
function tidy(design: Design, sources: readonly string[]) {
  const sides = [design.front, design.reverse].filter((side) => !!side);
  const used = [...new Set([0, ...sides.flatMap(({ layers }) => layers.flatMap((layer) => (layer.kind === "picture" ? [layer.picture] : [])))])].sort((a, b) => a - b);
  const same = (side: Side): Side => ({
    ...side, layers: side.layers.filter((layer) => layer.kind !== "text" || layer.text.trim()).map((layer) => (layer.kind === "picture" ? { ...layer, picture: used.indexOf(layer.picture) } : layer)),
  });
  return { design: { front: same(design.front), ...(design.reverse && { reverse: same(design.reverse) }) }, sources: used.map((i) => sources[i]) };
}

function Editor({ gift, sources: given, opened, onDone }: Props & { opened: Pictures }) {
  const [pictures, setPictures] = useState(opened);
  const [sources, setSources] = useState(given);
  // The window opens for one gift, so these stay the same.
  const [{ photo, modelName, print }] = useState(() => {
    const { photo, name } = getModel(getGift(gift.kind)!, gift.model);
    return { photo, modelName: name, print: printOf(gift) };
  });
  const setting: Setting = useMemo(() => ({ photo, print, pictures, style: gift.style }), [photo, print, pictures, gift.style]);
  const usual = inkOn(photo, gift.colour);
  const white = gift.style === PENCIL && printsWhite(photo, gift.colour);
  const [start] = useState(() => gift.design ?? startDesign(gift, setting, usual));

  const [face, setFace] = useState<Face>(start.reverse?.layers.length && !start.front.layers.length ? "reverse" : "front");
  const [picked, setPicked] = useState<number | null>(null);
  const [holding, setHolding] = useState(false);
  const [tab, setTab] = useState<Tab>("layout");
  const [signing, setSigning] = useState(false);
  // "Make it for me": what was typed, and what it became.
  const [words, setWords] = useState("");
  const [ideas, setIdeas] = useState<readonly Idea[]>();
  const [problem, setProblem] = useState("");
  const [turns, setTurns] = useState(!!print.round);

  const easel = useRef<Easel>(null);
  const flat = useRef<HTMLCanvasElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const hands = useRef<HTMLDivElement>(null);
  const turning = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const editor = useDesign(start, (design) => easel.current?.move(design[face] ?? EMPTY));
  const { design, live } = editor;
  const side = design[face] ?? EMPTY;
  const part = side.layers.find(({ id }) => id === picked);
  // New words can be read on the colour behind them.
  const dark = useMemo(() => isDark(side, pictures), [side, pictures]);
  const ink = dark ? "#ffffff" : usual;

  const withSide = (next: Side): Design => ({ ...live.current, [face]: next });
  const setSide = (next: Side) => editor.change(withSide(next));
  const now = () => live.current[face] ?? EMPTY;
  const swap = (id: number, change: (layer: Layer) => Layer): Side => {
    const from = now();
    return { ...from, layers: from.layers.map((layer) => (layer.id === id ? change(layer) : layer)) };
  };

  function pick(id: number | null) {
    if (id === picked) return;
    // Words that were emptied are gone.
    const empty = part?.kind === "text" && !part.text.trim() ? part.id : null;
    if (empty !== null) setSide({ ...now(), layers: now().layers.filter((layer) => layer.id !== empty) });
    setPicked(id);
    setHolding(false);
    const kind = now().layers.find((layer) => layer.id === id)?.kind;
    if (kind === "text") setTab((tab) => (tab === "colour" || tab === "more" ? tab : "text"));
    else if (kind) setTab((tab) => (tab === "text" ? (kind === "picture" ? "shape" : "colour") : tab === "ideas" ? "layout" : tab));
    else setTab((tab) => (tab === "more" ? "layout" : tab));
  }

  /** From the fingers. While the shape is held, the picture in it moves instead. */
  const grabbed = useRef<Layer>(undefined);
  function onMove(id: number, to: Placed) {
    const from = grabbed.current ?? now().layers.find((layer) => layer.id === id);
    if (!from) return;
    grabbed.current = from;
    editor.show(withSide(swap(id, (layer) => (holding && from.kind === "picture" && layer.kind === "picture"
      ? { ...layer, inside: insideOf(from, to, pictures) } : { ...layer, x: to.x, y: to.y, w: to.w, r: to.r }))), false);
  }

  // The hands are made once, and call the newest version of these.
  const newest = useRef({ pick, onMove, begin: editor.begin, finish: editor.finish });
  useEffect(() => { newest.current = { pick, onMove, begin: editor.begin, finish: editor.finish }; });

  useEffect(() => {
    const parts = { flat: flat.current!, strip: strip.current!, hands: hands.current!, turning: turning.current, marker: marker.current };
    const made = new Easel(parts, { gift, print, photo, white, dark: usual === "#ffffff" }, now(), pictures, {
      onPick: (id) => newest.current.pick(id),
      onStart: () => { grabbed.current = undefined; newest.current.begin(); },
      onMove: (id, to) => newest.current.onMove(id, to),
      onEnd: () => { grabbed.current = undefined; newest.current.finish(); },
    });
    easel.current = made;
    if (print.round && !made.turns) setTurns(false);
    return () => {
      easel.current = null;
      made.close();
    };
    // The window opens for one gift.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { easel.current?.show(side, picked, holding, pictures); }, [side, picked, holding, pictures]);
  // Words with letters that weren't used before are drawn again when their font is there.
  const texts = side.layers.map((layer) => (layer.kind === "text" ? `${layer.font}${layer.text}` : "")).join();
  useEffect(() => { fontsReady([live.current[face]]).then(() => easel.current?.move(live.current[face] ?? EMPTY)); }, [texts, face, live]);

  // The phone's keyboard covers the lower half: the editor becomes as high as what is left.
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const view = window.visualViewport;
    if (!view || !matchMedia("(pointer: coarse)").matches) return;
    const fit = () => {
      // Measured against the dialog: Safari makes the window's own height smaller too.
      const covered = (form.current?.parentElement?.clientHeight ?? 0) - view.height > 140 && view.scale < 1.05;
      form.current?.toggleAttribute("data-typing", covered);
      form.current?.style.setProperty("--seen", covered ? `${view.height}px` : "");
      form.current?.style.setProperty("--down", covered ? `${view.offsetTop}px` : "");
    };
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, []);

  /** Beside the main picture, where it is seen at once. */
  function add(layer: NewLayer) {
    const from = now();
    if (from.layers.length >= MAX_LAYERS) return setProblem(`A design can have ${MAX_LAYERS} parts.`);
    const main = mainPicture(from);
    const middle = main?.x ?? (from.layout === "one" ? sideOf(photo) * quarterOf(print) : 0);
    // Each next one a little further, so none is hidden by another.
    const many = (from.layers.length % 4) * 7;
    const corner = main && !layoutOf(from.layout).tiled ? { x: Math.min(main.w * 0.44, widthOf(print) * 0.34), y: Math.min(sizeOf(main, pictures).h * 0.36, 32) } : { x: 0, y: 0 };
    const at = { x: middle + (layer.kind === "text" ? 0 : corner.x - many), y: layer.kind === "text" ? layer.y : (main?.y ?? 0) - corner.y + many };
    // Never over the edge: it goes a little to the middle, or gets smaller.
    const w = Math.min(layer.w, roomAt(middle, from.layout, print));
    const over = w - roomAt(at.x, from.layout, print);
    if (over > 0) at.x -= (Math.sign(at.x - middle) * over) / 2;
    const id = nextId(from.layers);
    setSide({ ...from, layers: [...from.layers, { ...layer, ...at, w, id } as Layer] });
    setPicked(id);
    setHolding(false);
  }
  function addWords(text: string, font: FontId) {
    const { name } = startOf(photo, print, true);
    add({ kind: "text", text, font, colour: ink, r: 0, x: 0, y: lineFor(now(), setting), w: textWidth({ text, font }, name.high) });
  }
  async function addPhoto(file?: File) {
    if (!file) return;
    const wrong = photoProblem(file);
    if (wrong) return setProblem(wrong);
    try {
      const src = await smaller(file);
      const image = await openImage(src);
      setPictures([...pictures, image]);
      setSources([...sources, src]);
      easel.current?.use([...pictures, image]);
      setProblem("");
      add({ kind: "picture", picture: pictures.length, shape: isClear(image) ? undefined : "circle", x: 0, y: 0, w: 42, r: 0 });
    } catch {
      setProblem("Choose a JPG or PNG photo.");
    }
  }

  function remove() {
    if (!part) return;
    setSide({ ...now(), layers: now().layers.filter(({ id }) => id !== part.id) });
    setPicked(null);
    setHolding(false);
    if (tab === "more" || tab === "text") setTab("layout");
  }
  function copy() {
    if (!part) return;
    const id = nextId(now().layers);
    // Beside the first one, on the side with the most room.
    const step = part.x > (mainPicture(side)?.x ?? 0) ? -8 : 8;
    setSide({ ...now(), layers: [...now().layers, { ...part, id, x: part.x + step, y: part.y + 8, ...(part.kind === "text" && { name: undefined }) }] });
    setPicked(id);
  }
  function toFront(front: boolean) {
    const rest = now().layers.filter(({ id }) => id !== picked);
    if (part) setSide({ ...now(), layers: front ? [...rest, part] : [part, ...rest] });
  }
  function toMiddle() {
    if (!part) return;
    const middle = side.layout === "one" || (side.layout === "full" && print.round) ? sideOf(photo) * quarterOf(print) : 0;
    setSide(swap(part.id, (layer) => ({ ...layer, x: middle, y: 0, r: 0 })));
  }

  function onKeyDown(event: KeyboardEvent) {
    const typing = event.target instanceof HTMLInputElement;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z" && !typing) {
      event.preventDefault();
      if (event.shiftKey) editor.redo();
      else editor.undo();
      return;
    }
    if (typing || !part || signing || event.metaKey || event.ctrlKey || event.altKey) return;
    const step = event.shiftKey ? 6 : 1;
    const to = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (to) setSide(swap(part.id, (layer) => ({ ...layer, x: layer.x + to[0], y: layer.y + to[1] })));
    else if (event.key === "Delete" || event.key === "Backspace") remove();
    else if (event.key === "Escape") pick(null);
    else return;
    event.preventDefault();
  }

  const studio: Studio = {
    gift, setting, side, part, ink, white, setSide, add, slider: editor.slider, typing: editor.typing,
    patch: (layer, change) => setSide(swap(layer.id, (old) => ({ ...old, ...change }) as Layer)),
  };
  const area = print.round ? undefined : printArea(photo, print, face === "reverse");
  const spot: CSSProperties | undefined = area && { left: `${area.left}%`, top: `${area.top}%`, width: `${area.width}%`, height: `${area.height}%` };
  const long = widthOf(print) / 100;
  const shownPart = !part ? "" : part.kind === "picture" ? (part.picture ? "Your photo" : "Your picture") : part.kind === "text" ? part.text || "Words" : part.kind === "ink" ? "Your drawing" : SHAPES[part.sticker].name;
  const title = `Edit ${getGift(gift.kind)!.name.replace(/^[A-Z](?!-)/, (letter) => letter.toLowerCase())}`;

  return (
    <form ref={form} method="dialog" className="gift-editor" data-round={!!print.round} data-turns={turns} onKeyDown={onKeyDown} onSubmit={() => {
      editor.finish();
      // Opened and closed again: the gift stays as it was.
      if (live.current === start) return;
      const made = tidy(live.current, sources);
      onDone({ ...made, name: nameOf(made.design) });
    }}>
      <div className="crop-bar">
        <button type="button" className={icon} aria-label="Close without saving" onClick={(event) => closeWindow(event.currentTarget)}><X size={23} aria-hidden /></button>
        <div className="flex justify-center gap-2.5">
          <button type="button" aria-label="Undo" title="Undo" className={icon} disabled={!editor.can.undo} onClick={editor.undo}><Undo2 size={21} aria-hidden /></button>
          <button type="button" aria-label="Redo" title="Redo" className={icon} disabled={!editor.can.redo} onClick={editor.redo}><Redo2 size={21} aria-hidden /></button>
        </div>
        <button type="submit" className="h-11 justify-self-end rounded-full px-3 text-[16px] font-extrabold hover:bg-cream-deep">Done</button>
      </div>

      <div className="editor-stage" onPointerDown={(event) => { if (event.target === event.currentTarget) pick(null); }}>
        {print.round ? <>
          <div ref={turning} className="editor-turning" role="img" aria-label={`Your ${modelName.toLowerCase()} ${getGift(gift.kind)!.name.toLowerCase()}, which you can turn`}>
            {turns && <>
              <button type="button" aria-label="Turn left" className={`${round} absolute left-3`} onClick={() => easel.current?.turnBy(-1)}><ChevronLeft size={22} aria-hidden /></button>
              <button type="button" aria-label="Turn right" className={`${round} absolute right-3`} onClick={() => easel.current?.turnBy(1)}><ChevronRight size={22} aria-hidden /></button>
            </>}
          </div>
          <div className="editor-window" data-long={long > 3.4} style={{ "--window": Math.min(long, 3.4), "--long": long / Math.min(long, 3.4) } as CSSProperties}>
            <div ref={strip} className="editor-strip">
              <canvas ref={flat} role="img" aria-label="The whole print" className="size-full rounded-[7px] shadow-[0_0_0_1px_#14141414,0_4px_14px_#3a240e26]" style={{ background: behind(gift, print.bare) }} />
              <div ref={hands} className="editor-hands" />
              {turns && long < 5 && <span ref={marker} className="editor-marker" style={{ width: `${(print.round.around / print.wide) * 38}%` }} aria-hidden />}
            </div>
          </div>
        </> : (
          <div className="editor-photo" style={{ "--ratio": photoRatio(photo, print), "--pw": area!.width / 100, "--ph": area!.height / 100, "--px": (area!.left + area!.width / 2) / 100, "--py": (area!.top + area!.height / 2) / 100, "--room": print.bare ? 0.52 : 0.86, "--tall": print.bare ? 0.56 : 0.74 } as CSSProperties}>
            <GiftPhoto photo={photo} colour={gift.colour} ratio={photoRatio(photo, print)} back={face === "reverse"} eager design={<canvas ref={flat} className="absolute" style={spot} />} />
            <div ref={strip} className="absolute" style={spot}><div ref={hands} className="editor-hands" /></div>
          </div>
        )}
        <button type="button" aria-label="Make it for me" aria-pressed={tab === "ideas"} onClick={() => { setPicked(null); setTab(tab === "ideas" ? "layout" : "ideas"); }}
          className="editor-extra absolute top-3 left-3 flex h-10 items-center gap-2 rounded-full bg-white px-3.5 text-[13.5px] font-bold shadow-sm hover:bg-white-hover aria-pressed:bg-chosen">
          <WandSparkles size={17} aria-hidden /><span className="editor-label">Make it for me</span>
        </button>
        {print.reverse && (
          <div role="group" aria-label="Side" className="editor-extra absolute top-3 right-3 flex rounded-full bg-white p-1 shadow-sm">
            {(["front", "reverse"] as const).map((id) => (
              <button key={id} type="button" aria-pressed={id === face} onClick={() => { setPicked(null); setHolding(false); setFace(id); }} className="h-8 rounded-full px-3.5 text-[13.5px] font-bold hover:bg-white-hover aria-pressed:bg-chosen">{id === "front" ? "Front" : "Back"}</button>
            ))}
          </div>
        )}
      </div>

      <div className="editor-tools">
        <h2 className="crop-title">{title}</h2>
        {/* What can be done with the part that is picked. The line is always there, so nothing moves. */}
        <div className="editor-actions">
          {problem ? <p role="alert" className="flex-1 px-2 text-center text-[13px] font-bold text-[#b8141b]">{problem}</p> : part ? <>
            <p className="min-w-0 flex-1 truncate pl-2 text-[14px] font-extrabold md:pl-0">{shownPart}</p>
            <button type="button" className={icon} aria-label="Duplicate" title="Duplicate" onClick={copy}><Copy size={19} aria-hidden /></button>
            <button type="button" className={icon} aria-label="Bring to the front" title="Bring to the front" disabled={side.layers.at(-1)?.id === part.id} onClick={() => toFront(true)}><ArrowUpNarrowWide size={20} aria-hidden /></button>
            <button type="button" className={`${icon} aria-pressed:bg-chosen`} aria-label="Size and turn" title="Size and turn" aria-pressed={tab === "more"} onClick={() => setTab(tab === "more" ? "layout" : "more")}><SlidersHorizontal size={19} aria-hidden /></button>
            <button type="button" className={icon} aria-label="Delete" title="Delete" onClick={remove}><Trash2 size={19} aria-hidden /></button>
          </> : <>
            <p className="min-w-0 flex-1 pl-2 text-[13px]/[1.3] text-ink/75 md:pl-0">{side.layers.length ? <><span className="pointer-fine:hidden">Tap the picture to move it. Pinch to size it.</span><span className="hidden pointer-fine:inline">Click the picture to move, size or turn it.</span></> : "Choose a layout, words or a drawing for this side."}</p>
            <button type="button" className={icon} aria-label="Start again" title="Start again" disabled={design === start} onClick={() => { editor.change(start); }}><RotateCcw size={18} aria-hidden /></button>
          </>}
        </div>
        <div role="group" aria-label="Editing tools" className="editor-tabs">
          {TABS.map(([id, name, Icon]) => (
            <button key={id} type="button" aria-pressed={id === tab} onClick={() => { setProblem(""); setTab(id); }}
              className="flex min-w-0 flex-col items-center justify-center gap-1 text-[12px]/[1.2] font-bold whitespace-nowrap hover:text-toy-red aria-pressed:text-ink aria-pressed:shadow-[inset_0_-3px_0_var(--color-toy-red)] max-[350px]:text-[10.5px]">
              <Icon size={20} strokeWidth={1.8} aria-hidden />{name}
            </button>
          ))}
        </div>
        <div className="editor-panel" data-scrolls>
          {tab === "layout" && <Layouts studio={studio} />}
          {tab === "shape" && <Shapes studio={studio} holding={holding} onHold={(hold) => {
            // The picture inside moves, so it is the one that is picked.
            if (hold && part?.kind !== "picture") setPicked(mainPicture(side)?.id ?? null);
            setHolding(hold);
          }} />}
          {tab === "text" && <Words studio={studio} onAdd={addWords} />}
          {tab === "touch" && <Touch studio={studio} onDraw={() => setSigning(true)} onPhoto={addPhoto} more={pictures.length <= MAX_ADDED} />}
          {tab === "colour" && <Colours key={part?.kind} studio={studio} onBlend={!!mainPicture(side) && !isClear(pictures[0])} />}
          {tab === "effects" && <Looks studio={studio} />}
          {tab === "more" && <More studio={studio} onCentre={toMiddle} onBack={() => toFront(false)} />}
          {tab === "ideas" && <Ideas studio={studio} name={nameOf(design) || gift.name} words={words} onWords={setWords} ideas={ideas} onIdeas={setIdeas} onPick={(next) => { setPicked(null); setSide(next); }} />}
        </div>
      </div>

      {signing && <SignPad colour={ink} colours={onlyWhite(gift) ? ["#ffffff"] : COLOURS} dark={ink === "#ffffff"} onClose={() => setSigning(false)} onAdd={(drawn, wide) => {
        setSigning(false);
        add({ kind: "ink", ...drawn, x: 0, y: 0, r: 0, w: Math.min(70, 18 + wide * 50) });
      }} />}
    </form>
  );
}

/** Moving the picture in its shape. The picture always fills the shape. */
function insideOf(from: PictureLayer, to: Placed, pictures: Pictures): PictureLayer["inside"] {
  const image = pictures[from.picture];
  const [a, b] = from.shape && from.shape in SHAPES ? SHAPES[from.shape as keyof typeof SHAPES].size : [1, 1];
  const [ratio, own] = [a / b, image.naturalWidth / image.naturalHeight];
  const { x, y, zoom: was } = { x: 0.5, y: 0.5, zoom: 1, ...from.inside };
  const zoom = Math.min(4, Math.max(1, (was * to.w) / from.w));
  const seen = [Math.min(1, ratio / own) / zoom, Math.min(1, own / ratio) / zoom];
  const turn = (-from.r * Math.PI) / 180;
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const along = (dx * Math.cos(turn) - dy * Math.sin(turn)) * (from.flip ? -1 : 1);
  const down = dx * Math.sin(turn) + dy * Math.cos(turn);
  const held = (at: number, part: number) => Math.min(1 - part / 2, Math.max(part / 2, at));
  return { x: held(held(x, seen[0]) - (along / from.w) * seen[0], seen[0]), y: held(held(y, seen[1]) - (down / (from.w / ratio)) * seen[1], seen[1]), zoom };
}
