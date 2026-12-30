import Konva from "konva/lib/Core";
import type { Layer as Sheet } from "konva/lib/Layer";
import type { Stage } from "konva/lib/Stage";
import { Line } from "konva/lib/shapes/Line";
import { Rect } from "konva/lib/shapes/Rect";
import { Transformer } from "konva/lib/shapes/Transformer";
import { cellsOf, layoutOf, widthOf, type Layer, type Side } from "@/lib/giftDesign";
import type { Print } from "@/lib/giftPrints";
import { sizeOf, tilesOf, type Pictures } from "../design/draw";
import { mainPicture } from "../design/arrange";

export type Placed = Pick<Layer, "x" | "y" | "w" | "r">;
type Events = {
  /** Something was touched, or the empty print (null). */
  onPick: (id: number | null) => void;
  onStart: () => void;
  onMove: (id: number, to: Placed) => void;
  onEnd: () => void;
};

/** Space around the print for the round handles of a part that reaches its edge, in pixels. */
const EDGE = 30;
/** How near something has to be to jump into line, in pixels, and to a straight angle, in degrees. */
const NEAR = 6;
const LEVEL = 4;

Konva.hitOnDragEnabled = true;

/**
 * The hands of the editor: an empty sheet over the print, with an unseen box on every part. It says what is picked, moved,
 * sized and turned. What is seen is drawn by design/draw.ts, the same way as on the page and in the cart.
 */
export class Board {
  private stage: Stage;
  private sheet: Sheet = new Konva.Layer();
  private boxes = new Konva.Group();
  private handles: Transformer;
  private lines: Line[];
  private limits = new Rect({ stroke: "#141414", strokeWidth: 1, dash: [5, 5], opacity: 0.35, listening: false, visible: false });
  private unit = 1;
  private side!: Side;
  private print!: Print;
  private pictures: Pictures = [];
  private picked: number | null = null;
  /** The copy of the part that was touched: the handles stay with it. */
  private copy = 0;
  private start?: { layer: Layer; x: number; y: number };
  private pinch?: { layer: Layer; x: number; y: number; long: number; angle: number };
  private wheel?: ReturnType<typeof setTimeout>;
  /** The picture moves inside its shape, so the shape itself stays where it is. */
  holding = false;

  /** A white frame on something dark, or it can't be seen. */
  light(on: boolean) { this.handles.borderStroke(on ? "#ffffff" : "#141414"); }

  constructor(private box: HTMLDivElement, private events: Events, coarse: boolean) {
    this.stage = new Konva.Stage({ container: box });
    this.handles = new Transformer({
      enabledAnchors: ["top-left", "top-right", "bottom-left", "bottom-right"], keepRatio: true, flipEnabled: false,
      rotationSnaps: [0, 45, 90, 135, 180, 225, 270, 315], rotationSnapTolerance: LEVEL,
      anchorSize: coarse ? 18 : 13, anchorCornerRadius: 9, anchorStroke: "#141414", anchorFill: "#ffffff", anchorStrokeWidth: 1.5,
      borderStroke: "#141414", borderStrokeWidth: 1.5, rotateAnchorOffset: coarse ? 20 : 18,
      // A finger needs more than what is drawn.
      anchorStyleFunc: (anchor: Rect) => { anchor.hitStrokeWidth(coarse ? 22 : 10); },
      boundBoxFunc: (before, after) => (Math.abs(after.width) < 14 ? before : after),
    });
    this.lines = [0, 1].map(() => new Line({ points: [0, 0, 0, 0], stroke: "#e5262e", strokeWidth: 1, listening: false, visible: false }));
    this.sheet.add(this.limits, this.boxes, this.handles, ...this.lines);
    this.stage.add(this.sheet);
    this.stage.on("mousedown touchstart", ({ target }) => { if (target === (this.stage as unknown)) this.events.onPick(null); });
    this.stage.on("touchstart touchmove", ({ evt }) => this.onPinch(evt as TouchEvent));
    this.stage.on("touchend touchcancel", ({ evt }) => { if (this.pinch && (evt as TouchEvent).touches.length < 2) this.finish(); });
    box.addEventListener("wheel", this.onWheel, { passive: false });
    this.handles.on("transformstart", () => this.begin(this.handles.nodes()[0]));
    this.handles.on("transform", () => {
      const node = this.handles.nodes()[0];
      if (node && this.start) this.events.onMove(this.start.layer.id, { ...this.moved(node), w: this.start.layer.w * node.scaleX(), r: node.rotation() });
    });
    this.handles.on("transformend", () => this.finish());
  }

  close() {
    clearTimeout(this.wheel);
    this.box.removeEventListener("wheel", this.onWheel);
    this.stage.destroy();
  }

  /** How wide the print is on the screen. */
  resize(width: number, height: number) {
    if (!width || !height) return;
    this.stage.size({ width: width + EDGE * 2, height: height + EDGE * 2 });
    this.unit = height / 100;
    this.boxes.position({ x: width / 2 + EDGE, y: height / 2 + EDGE });
    this.boxes.scale({ x: this.unit, y: this.unit });
    if (this.side) this.show(this.side, this.picked, this.print, this.pictures);
  }

  /** After every change. A part that is being moved keeps its own box. */
  show(side: Side, picked: number | null, print: Print, pictures: Pictures) {
    Object.assign(this, { side, picked, print, pictures });
    if (this.start) return;
    const w = widthOf(print);
    const [across, top, bottom] = print.trim.map((mm) => (mm / print.high) * 100 * this.unit);
    this.limits.setAttrs({ x: EDGE + across, y: EDGE + top, width: w * this.unit - across * 2, height: 100 * this.unit - top - bottom });
    const tiled = layoutOf(side.layout).tiled ? mainPicture(side) : undefined;
    const wanted = side.layers.flatMap((layer) => {
      const { w: wide, h: high } = sizeOf(layer, pictures);
      const spots = layer === tiled ? tilesOf(layer, w, pictures).map(([x, y]) => ({ x, y })) : cellsOf(print, side.layout).map(({ x, y }) => ({ x: x + layer.x, y: y + layer.y }));
      return spots.map((spot, copy) => ({ ...spot, id: `${layer.id}/${copy}`, width: wide, height: high, offsetX: wide / 2, offsetY: high / 2, rotation: layer.r, scaleX: 1, scaleY: 1 }));
    });
    const old = new Map(this.boxes.getChildren().map((node) => [node.id(), node as Rect]));
    for (const box of wanted) {
      const known = old.get(box.id);
      old.delete(box.id);
      const node = known ?? this.newBox(box.id);
      node.setAttrs(box);
      node.moveToTop();
    }
    old.forEach((node) => node.destroy());
    const nodes = picked === null ? [] : this.boxes.find<Rect>((node: Rect) => node.id().startsWith(`${picked}/`));
    this.handles.nodes(nodes.length ? [nodes.find((node) => node.id() === `${picked}/${this.copy}`) ?? nodes[0]] : []);
    // Around something small, the round handles stay clear of it.
    const [box] = this.handles.nodes();
    this.handles.padding(box ? Math.max(1, (46 - Math.min(box.width(), box.height()) * this.unit) / 2) : 1);
    this.handles.enabledAnchors(this.holding ? [] : ["top-left", "top-right", "bottom-left", "bottom-right"]);
    this.handles.rotateEnabled(!this.holding);
    this.limits.visible(false);
    this.sheet.batchDraw();
  }

  private newBox(id: string) {
    // A clear fill, so the whole box can be touched.
    const node = new Rect({ id, fill: "transparent", draggable: true });
    this.boxes.add(node);
    const [layer, copy] = id.split("/").map(Number);
    node.on("mousedown touchstart", () => {
      this.copy = copy;
      if (this.picked !== layer) this.events.onPick(layer);
    });
    node.on("mouseenter", () => { this.box.style.cursor = "move"; });
    node.on("mouseleave", () => { this.box.style.cursor = ""; });
    node.on("dragstart", () => this.begin(node));
    node.on("dragmove", () => {
      if (!this.start || this.pinch) return;
      if (!this.holding) this.snap(node);
      this.events.onMove(layer, { ...this.start.layer, ...this.moved(node) });
      if (this.holding) node.position(this.start);
    });
    node.on("dragend", () => { if (!this.pinch) this.finish(); });
    return node;
  }

  private begin(node?: Konva.Node) {
    const layer = this.side.layers.find(({ id }) => id === Number(node?.id().split("/")[0]));
    if (!node || !layer) return;
    this.start = { layer, x: node.x(), y: node.y() };
    // What can be cut off is shown while something moves.
    this.limits.visible(!this.holding);
    this.events.onStart();
  }
  private moved(node: Konva.Node) {
    const { layer, x, y } = this.start!;
    return { x: layer.x + node.x() - x, y: layer.y + node.y() - y, w: layer.w, r: layer.r };
  }
  private finish() {
    this.start = undefined;
    this.pinch = undefined;
    this.lines.forEach((line) => line.visible(false));
    this.events.onEnd();
  }

  /** In line with the middle of its place, or with another part. */
  private snap(node: Konva.Node) {
    const { layer, x, y } = this.start!;
    const others = this.side.layers.filter(({ id }) => id !== layer.id);
    const { width, height } = this.stage.size();
    for (const [i, axis] of (["x", "y"] as const).entries()) {
      const from = axis === "x" ? x - layer.x : y - layer.y;
      const spots = [0, ...others.map((other) => other[axis])].map((spot) => spot + from);
      const near = spots.find((spot) => Math.abs(node[axis]() - spot) * this.unit < NEAR);
      this.lines[i].visible(near !== undefined);
      if (near === undefined) continue;
      node[axis](near);
      const at = near * this.unit + (axis === "x" ? width : height) / 2;
      this.lines[i].points(axis === "x" ? [at, EDGE, at, height - EDGE] : [EDGE, at, width - EDGE, at]);
    }
  }

  /** Two fingers size, turn and move the part that is picked, or the picture. */
  private onPinch(event: TouchEvent) {
    const [a, b] = event.touches;
    if (!b) return;
    event.preventDefault();
    const now = { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, long: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), angle: (Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX) * 180) / Math.PI };
    if (!this.pinch) {
      const layer = this.start?.layer ?? this.side.layers.find(({ id }) => id === this.picked) ?? mainPicture(this.side);
      if (!layer) return;
      this.pinch = { layer, ...now };
      this.boxes.find((node: Konva.Node) => node.isDragging()).forEach((node) => node.stopDrag());
      this.start ??= { layer, x: 0, y: 0 };
      this.events.onPick(layer.id);
      this.events.onStart();
      return;
    }
    const { layer, x, y, long, angle } = this.pinch;
    const turned = layer.r + now.angle - angle;
    const level = Math.round(turned / 90) * 90;
    this.events.onMove(layer.id, {
      x: layer.x + (now.x - x) / this.unit, y: layer.y + (now.y - y) / this.unit,
      w: Math.max(4, layer.w * (now.long / Math.max(1, long))), r: Math.abs(turned - level) < LEVEL ? level : turned,
    });
  }

  /** The wheel, or two fingers on a trackpad. */
  private onWheel = (event: WheelEvent) => {
    if (event.metaKey) return;
    event.preventDefault();
    if (this.start && !this.wheel) return;
    const layer = this.side.layers.find(({ id }) => id === this.picked) ?? mainPicture(this.side);
    if (!layer) return;
    if (!this.wheel) {
      this.start = { layer, x: 0, y: 0 };
      this.events.onPick(layer.id);
      this.events.onStart();
    }
    const delta = event.deltaY * (event.deltaMode ? 16 : 1);
    this.events.onMove(layer.id, { ...layer, w: Math.max(4, layer.w * Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.002))) });
    clearTimeout(this.wheel);
    this.wheel = setTimeout(() => {
      this.wheel = undefined;
      this.finish();
    }, 180);
  };

  /** The newest places, while something moves. */
  follow(side: Side) {
    this.side = side;
  }
}
