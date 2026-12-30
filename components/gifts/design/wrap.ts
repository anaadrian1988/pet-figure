import { cellsOf, layoutOf, quarterOf, type Side } from "@/lib/giftDesign";
import type { Print } from "@/lib/giftPrints";
import type { GiftPhotoId } from "@/lib/gifts";
import { roundOf, sideOf } from "../GiftPhoto";
import { canvasOf } from "./draw";

/** Which part of the print the gift's photo shows, in units of the design. */
export const facing = (photo: GiftPhotoId, print: Print, side: Side) =>
  sideOf(photo) * quarterOf(print) || (print.round && layoutOf(side.layout).each === "both" ? cellsOf(print, side.layout)[0].x : 0);

/** The print on the photo of a round gift, laid around it in thin strips. `front` is the part of the print that is in the middle, in units of the design. `size` is the photo's. */
export function wrapOn(print: HTMLCanvasElement, photo: GiftPhotoId, { wide, high, round }: Print, front: number, [width, height]: readonly [number, number]) {
  const [canvas, pen] = canvasOf(width, height);
  const body = roundOf(photo);
  if (!body || !round) return canvas;
  const { left, right, top, bottom, sag, narrow = 1 } = body;
  const middle = ((left + right) / 200) * width;
  const reach = ((right - left) / 200) * width;
  const radius = round.around / Math.PI / 2;
  const dot = print.width / wide;
  const from = ((front / 100) * high) / radius;
  pen.imageSmoothingQuality = "high";
  for (let x = -Math.floor(reach); x < reach; x++) {
    const [a, b] = [Math.asin(Math.max(-1, x / reach)), Math.asin(Math.min(1, (x + 1.6) / reach))];
    const at = (from + a) * radius + wide / 2;
    const up = 1 - Math.cos((a + b) / 2);
    const edges = [((top - sag[0] * up) / 100) * height, ((bottom - sag[1] * up) / 100) * height];
    const mm = (edges[1] - edges[0]) / round.tall;
    const [y0, y1] = [edges[1] - (round.up + high) * mm, edges[1] - round.up * mm];
    // Narrower towards the bottom, so a strip leans in.
    const widthAt = (y: number) => 1 - ((1 - narrow) * (y - edges[0])) / (edges[1] - edges[0]);
    const [x0, x1] = [middle + x * widthAt(y0), middle + x * widthAt(y1)];
    pen.setTransform(1, 0, (x1 - x0) / (y1 - y0), 1, x0, y0);
    pen.drawImage(print, at * dot, 0, Math.max(0.5, (b - a) * radius * dot), print.height, 0, 0, 1.6, y1 - y0);
  }
  return canvas;
}
