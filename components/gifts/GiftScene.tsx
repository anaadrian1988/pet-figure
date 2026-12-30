import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { getGift, getModel, type GiftChoice } from "@/lib/gifts";
import { giftWidth, hangs } from "./GiftPhoto";
import GiftView from "./GiftView";
import "./GiftScene.css";

/** `sources`: the gift's picture, then the ones that were added in the editor. */
export type Piece = { id: string; gift: GiftChoice; sources?: readonly string[] };

/** Finished gifts on the table, or on the wall. `photo` is the photo they were made from. `current` stands out from the others. */
export default function GiftScene({ pieces, photo, current, label, sizes, eager, className = "", children }: {
  pieces: readonly Piece[]; photo?: string; current?: string | null; label: string; sizes: string; eager?: boolean; className?: string; children?: ReactNode;
}) {
  const [{ gift }] = pieces;
  const model = getModel(getGift(gift.kind)!, gift.model);
  return (
    <div role="img" aria-label={label} className={`gift-scene ${className}`} data-wall={hangs(model.photo)} data-photo={!!photo}
      style={{ "--count": pieces.length, "--share": pieces.length > 1 ? 0.82 : 1 } as CSSProperties}>
      <Image src="/gifts/room.webp" alt="" width={1352} height={1434} sizes={sizes} loading={eager ? "eager" : "lazy"} />
      <div className="gift-row">
        {pieces.map(({ id, gift, sources }) => (
          <span key={id} className={`gift-piece ${current && current !== id ? "opacity-50" : ""}`}
            style={{ "--wide": giftWidth(getModel(getGift(gift.kind)!, gift.model).photo) } as CSSProperties}>
            <GiftView gift={gift} sources={sources} eager={eager} />
          </span>
        ))}
      </div>
      {photo && <span className="gift-photo"><Image src={photo} alt="" width={320} height={320} sizes="120px" loading={eager ? "eager" : "lazy"} className="aspect-[4/5] w-full object-cover" /></span>}
      {children}
    </div>
  );
}
