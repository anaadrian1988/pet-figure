"use client";

import { useEffect, useRef } from "react";
import { isEmpty } from "@/lib/giftDesign";
import { openImage } from "@/lib/findFaces";
import { printOf } from "@/lib/giftPrints";
import { getGift, getModel, PENCIL, type GiftChoice } from "@/lib/gifts";
import { giftRatio, printArea, printsWhite } from "../GiftPhoto";
import { canvasOf, drawSide, fontsReady } from "./draw";
import { facing, wrapOn } from "./wrap";

const WIDE = 640;
/** The back is shown when it was asked for, or when there is nothing on the front. */
export const showsBack = ({ design, place }: Pick<GiftChoice, "design" | "place">) => (design ? !isEmpty(design.reverse) && (place === "Back" || isEmpty(design.front)) : place === "Back");

/** What was made in the editor, on the photo of the gift. It fills the photo. */
export default function DesignLayer({ gift, sources }: { gift: GiftChoice; sources: readonly string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { design, kind, model, colour, size, style } = gift;
  const { photo } = getModel(getGift(kind)!, model);
  const print = printOf(gift);
  const back = showsBack(gift);
  const area = print.round ? undefined : printArea(photo, print, back);
  const made = JSON.stringify(design);
  // Pictures are only ever added, so the first one and how many there are say it all.
  const pictures = `${sources.length} ${sources[0]}`;

  useEffect(() => {
    if (!design) return;
    let current = true;
    const print = printOf({ kind, model, size });
    const side = back ? design.reverse! : design.front;
    Promise.all([Promise.all(sources.map(openImage)), fontsReady([side])]).then(([images]) => {
      const to = canvas.current;
      if (!current || !to) return;
      const wide = print.round ? Math.min(2000, (WIDE * print.wide * 1.6) / print.round.around * Math.PI) : WIDE;
      const [flat] = canvasOf(wide, (wide * print.high) / print.wide);
      drawSide(flat, side, print, images, style === PENCIL && printsWhite(photo, colour));
      const done = print.round ? wrapOn(flat, photo, print, facing(photo, print, side), [WIDE, WIDE / giftRatio(photo)]) : flat;
      Object.assign(to, { width: done.width, height: done.height });
      to.getContext("2d")!.drawImage(done, 0, 0);
    }).catch(() => {});
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `made` and `pictures` stand for the design and its pictures, which are new objects each time
  }, [made, back, kind, model, size, colour, style, photo, pictures]);

  return <canvas ref={canvas} className="absolute" style={area ? { left: `${area.left}%`, top: `${area.top}%`, width: `${area.width}%`, height: `${area.height}%` } : { inset: 0, width: "100%", height: "100%" }} />;
}
