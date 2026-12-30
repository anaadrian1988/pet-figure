/* eslint-disable @next/next/no-img-element -- the visitor's own picture, only in this browser */
import { useId, type ReactNode } from "react";
import { getGift, getModel, PENCIL, type GiftChoice } from "@/lib/gifts";
import { photoStyle, type Crop } from "@/lib/portraitPictures";
import GiftPhoto, { giftRatio, printsWhite } from "./GiftPhoto";

/** The whole picture shows on a gift to begin with, so nobody's ears are cut off. */
export const whole: Crop = { x: 0.5, y: 0.5, zoom: 1, fit: true };

/** The picture as it is printed: a pencil drawing turns white on dark fabric and on glass. */
export function printed({ kind, model, colour, style }: GiftChoice) {
  return style === PENCIL && printsWhite(getModel(getGift(kind)!, model).photo, colour);
}

/** The finished gift, as wide as its space, or as large as fits in it (`fit`). `children` takes the place of the picture, for the editor. */
export default function GiftView({ gift, src, fit, eager, children }: { gift: GiftChoice; src?: string; fit?: boolean; eager?: boolean; children?: ReactNode }) {
  const { photo } = getModel(getGift(gift.kind)!, gift.model);
  const crop = gift.crop ?? whole;
  const view = (
    <GiftPhoto photo={photo} eager={eager} colour={gift.colour} name={gift.name} back={gift.place === "Back"} around={gift.place === "All around"}>
      {children ?? (src && (
        <span className="block size-full overflow-hidden"><Ink white={printed(gift)}>{(ink) => <img src={src} alt="" className="size-full" style={withInk(photoStyle(crop), ink)} />}</Ink></span>
      ))}
    </GiftPhoto>
  );
  if (!fit) return view;
  return (
    <span className="grid [container-type:size] size-full place-items-center">
      <span className="block" style={{ width: `min(100cqw, 100cqh * ${giftRatio(photo)})` }}>{view}</span>
    </span>
  );
}

export const withInk = (style: ReturnType<typeof photoStyle>, ink?: string) => (ink ? { ...style, filter: `${style.filter === "none" ? "" : style.filter} ${ink}` } : style);

/** Turns a drawing with a clear background into white ink: the lighter a part is, the whiter it prints. Made by the browser, so both versions come from one picture. */
export function Ink({ white, children }: { white: boolean; children: (filter?: string) => ReactNode }) {
  const id = useId();
  if (!white) return children();
  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .42 .75 .14 0 -.04" />
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
      </svg>
      {children(`url(#${id})`)}
    </>
  );
}
