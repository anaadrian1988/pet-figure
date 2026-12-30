import { quarterOf, type Side } from "@/lib/giftDesign";
import type { Print } from "@/lib/giftPrints";
import type { GiftChoice, GiftPhotoId } from "@/lib/gifts";
import { drawSide, isDark, type Pictures } from "../design/draw";
import { facing } from "../design/wrap";
import { Board, type Placed } from "./Board";
import { roundGift, type RoundGift } from "./round";

type Parts = {
  /** The print, and its place on the screen. */
  flat: HTMLCanvasElement;
  strip: HTMLElement;
  hands: HTMLDivElement;
  /** For a round gift: where the turning preview goes, and the line under the print that says which part of it is in front. */
  turning?: HTMLElement | null;
  marker?: HTMLElement | null;
};
type Work = { gift: GiftChoice; print: Print; photo: GiftPhotoId; white: boolean; /** The gift itself is. */ dark: boolean };
type Hands = { onPick: (id: number | null) => void; onStart: () => void; onMove: (id: number, to: Placed) => void; onEnd: () => void };

const QUARTER = Math.PI / 2;
/** Draws the print and the gift it is on, once per frame at most. Only the visitor turns the gift: nothing in here does. */
export class Easel {
  /** False where the browser can't draw the turning preview. */
  readonly turns: boolean;
  private board: Board;
  private round: RoundGift | null = null;
  private canvas?: HTMLCanvasElement;
  private size: ResizeObserver;
  private frame = 0;
  private glide = 0;
  private turn: number;
  private stale = true;
  private grip?: { id: number; x: number; at: number; speed: number };

  constructor(private parts: Parts, private work: Work, private side: Side, private pictures: Pictures, hands: Hands) {
    const { flat, strip, turning } = parts;
    const { print, gift, photo } = work;
    const long = print.round ? Math.min(2300, 1500 * Math.max(1, print.wide / print.high / 3)) : 1200;
    const scale = long / Math.max(print.wide, print.high);
    Object.assign(flat, { width: Math.round(print.wide * scale), height: Math.round(print.high * scale) });
    this.turn = (facing(photo, print, side) / (quarterOf(print) || 1)) * QUARTER;
    this.board = new Board(parts.hands, hands, matchMedia("(pointer: coarse)").matches);
    if (turning) {
      this.canvas = document.createElement("canvas");
            this.round = roundGift(this.canvas, gift, print);
      if (this.round) turning.prepend(this.canvas);
      turning.addEventListener("pointerdown", this.onDown);
      turning.addEventListener("pointermove", this.onDrag);
      for (const end of ["pointerup", "pointercancel"] as const) turning.addEventListener(end, this.onUp);
    }
    this.turns = !!this.round;
    this.size = new ResizeObserver(() => this.fit());
    this.size.observe(strip);
    if (turning) this.size.observe(turning);
  }

  close() {
    const { turning } = this.parts;
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.glide);
    this.size.disconnect();
    this.board.close();
    this.round?.close();
    this.canvas?.remove();
    turning?.removeEventListener("pointerdown", this.onDown);
    turning?.removeEventListener("pointermove", this.onDrag);
    for (const end of ["pointerup", "pointercancel"] as const) turning?.removeEventListener(end, this.onUp);
  }

  /** After a picture was added. */
  use(pictures: Pictures) {
    this.pictures = pictures;
  }
  show(side: Side, picked: number | null, holding: boolean, pictures: Pictures) {
    this.use(pictures);
    this.board.holding = holding;
    this.board.light(this.work.dark || isDark(side, pictures));
    this.board.show(side, picked, this.work.print, pictures);
    this.move(side);
  }
  /** While a part moves: only what is seen changes. */
  move(side: Side) {
    this.side = side;
    this.board.follow(side);
    this.stale = true;
    this.paint();
  }

  /** One quarter on, from where it is. */
  turnBy(step: 1 | -1) {
    const to = (Math.round(this.turn / QUARTER - step * 0.2) + step) * QUARTER;
    cancelAnimationFrame(this.glide);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return this.turnTo(to);
    const from = this.turn;
    const start = performance.now();
    const next = (now: number) => {
      const t = Math.min(1, (now - start) / 420);
      this.turnTo(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) this.glide = requestAnimationFrame(next);
    };
    this.glide = requestAnimationFrame(next);
  }

  private turnTo(turn: number) {
    this.turn = turn;
    this.paint();
  }

  private fit() {
    const { strip, turning } = this.parts;
    this.board.resize(strip.clientWidth, strip.clientHeight);
    if (turning && this.canvas) {
      const dots = Math.min(2.5, devicePixelRatio);
      Object.assign(this.canvas, { width: Math.round(this.canvas.clientWidth * dots), height: Math.round(this.canvas.clientHeight * dots) });
      // A canvas that changed its size is empty until it is drawn again, which would show as a flash.
      cancelAnimationFrame(this.frame);
      this.draw();
    }
  }

  private paint() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.draw());
  }
  private draw() {
    const { flat, strip, marker } = this.parts;
    const { pictures, work: { print, white } } = this;
    if (this.stale) {
      drawSide(flat, this.side, print, pictures, white);
      this.round?.print(flat);
      this.stale = false;
    }
    if (this.canvas?.width) this.round?.draw(this.turn);
    if (!print.round) return;
    // From -½ to ½ of the way around.
    const part = (this.turn / QUARTER / 4) % 1;
    const front = ((part > 0.5 ? part - 1 : part < -0.5 ? part + 1 : part) * print.round.around) / print.wide;
    if (marker) marker.style.left = `${(front + 0.5) * 100}%`;
    // A long print is larger than the screen, so it goes along with the gift.
    const room = strip.parentElement!.clientWidth;
    const more = Math.max(0, (strip.clientWidth - room) / 2);
    strip.style.translate = more ? `${Math.max(-more, Math.min(more, -front * strip.clientWidth))}px 0` : "";
  }

  private onDown = (event: PointerEvent) => {
    if (event.button || this.grip || (event.target as Element).closest("button")) return;
    cancelAnimationFrame(this.glide);
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.grip = { id: event.pointerId, x: event.clientX, at: event.timeStamp, speed: 0 };
  };
  private onDrag = (event: PointerEvent) => {
    const { grip } = this;
    if (grip?.id !== event.pointerId) return;
    const step = -(event.clientX - grip.x) / (this.parts.turning!.clientHeight * 0.34);
    const time = Math.max(1, event.timeStamp - grip.at);
    this.grip = { ...grip, x: event.clientX, at: event.timeStamp, speed: grip.speed * 0.6 + (step / time) * 0.4 };
    this.turnTo(this.turn + step);
  };
  private onUp = (event: PointerEvent) => {
    const { grip } = this;
    if (grip?.id !== event.pointerId) return;
    this.grip = undefined;
    // It runs on a little, like the real thing on a table.
    let speed = event.timeStamp - grip.at > 60 || matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : grip.speed * 16;
    const run = () => {
      speed *= 0.92;
      if (Math.abs(speed) < 0.002) return;
      this.turnTo(this.turn + speed);
      this.glide = requestAnimationFrame(run);
    };
    run();
  };
}
