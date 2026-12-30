/* eslint-disable @next/next/no-img-element -- the visitor's own picture, only in this tab */
import type { ReactNode } from "react";
import { photoStyle, type Crop } from "@/lib/portraitPictures";

const soft = "drop-shadow-[0_10px_14px_#3a240e30]";

/** A portrait that doesn't go on the wall: the download as it is, or on a greeting card. */
export default function Mockup({ kind, src, children, crop }: { kind: "digital" | "card"; src: string; children?: ReactNode; crop?: Crop }) {
  const art = children ?? <img src={src} alt="" className="size-full object-cover" style={photoStyle(crop)} />;
  if (kind === "digital") return <span className={`block aspect-[3/4] h-[84%] max-w-full overflow-hidden rounded-md ${soft}`}>{art}</span>;
  return (
    <span className={`relative block aspect-[3/4] h-[76%] max-w-full ${soft}`}>
      <span className="absolute inset-0 origin-left skew-y-6 rounded-[4px] bg-[#e9dfcd]" />
      <span className="absolute inset-0 rounded-[4px] bg-white"><span className="absolute inset-[5%] overflow-hidden">{art}</span></span>
    </span>
  );
}
