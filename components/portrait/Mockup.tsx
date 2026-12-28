/* eslint-disable @next/next/no-img-element -- the visitor's own picture, only in this tab */
import { useId, type ReactNode } from "react";
import { photoStyle, type Crop } from "@/lib/portraitPictures";

export type MockupKind = "digital" | "pillow" | "mug" | "tshirt" | "hoodie" | "card";

const soft = "drop-shadow-[0_10px_14px_#3a240e30]";

/** Simple drawings until there are real product photos to put the picture in. */
export default function Mockup({ kind, src, dark = false, children, crop }: {
  kind: MockupKind; src: string; dark?: boolean; children?: ReactNode; crop?: Crop;
}) {
  const clip = useId();
  const art = children ?? <img src={src} alt="" className="size-full object-cover" style={photoStyle(crop)} />;
  if (kind === "digital") return <span className={`block aspect-[3/4] h-[84%] max-w-full overflow-hidden rounded-md ${soft}`}>{art}</span>;
  if (kind === "card") return (
    <span className={`relative block aspect-[3/4] h-[76%] max-w-full ${soft}`}>
      <span className="absolute inset-0 origin-left skew-y-6 rounded-[4px] bg-[#e9dfcd]" />
      <span className="absolute inset-0 rounded-[4px] bg-white"><span className="absolute inset-[5%] overflow-hidden">{art}</span></span>
    </span>
  );
  if (kind === "pillow") return (
    <span className={`relative block aspect-square h-[86%] max-w-full ${soft}`}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <clipPath id={clip} clipPathUnits="objectBoundingBox"><path d="M.07 .07Q.5 .15 .93 .07Q.86 .5 .93 .93Q.5 .86 .07 .93Q.14 .5 .07 .07Z" /></clipPath>
      </svg>
      <span className="block size-full overflow-hidden" style={{ clipPath: `url(#${clip})` }}>{art}</span>
    </span>
  );
  if (kind === "mug") return (
    <span className={`relative block aspect-[220/190] h-[80%] max-w-full ${soft}`}>
      <svg viewBox="0 0 220 190" className="size-full" preserveAspectRatio="none" aria-hidden>
        <path d="M158 52h18a34 40 0 0 1 0 82h-18" fill="none" stroke="#fff" strokeWidth="15" />
        <path d="M22 18h140v140q0 18-18 18H40q-18 0-18-18Z" fill="#fff" />
        <ellipse cx="92" cy="18" rx="70" ry="7" fill="#efe7da" />
      </svg>
      <span className="absolute top-[17.895%] left-[19.091%] h-[64.211%] w-[41.818%] overflow-hidden rounded-sm">{art}</span>
    </span>
  );
  const cloth = dark ? "#23211f" : "#fff";
  const seam = dark ? "#ffffff22" : "#1414141c";
  return (
    <span className={`relative block aspect-[220/210] h-[92%] max-w-full ${soft}`}>
    <svg viewBox="0 0 220 210" className="size-full" preserveAspectRatio="none" aria-hidden>
      {kind === "tshirt"
        ? <path d="M78 14Q110 34 142 14L206 48 186 88 164 78V200H56V78L34 88 14 48Z" fill={cloth} stroke={seam} strokeWidth="2" />
        : <>
            <path d="M74 30L38 48 8 176l28 8 20-74V202H164V110l20 74 28-8L182 48 146 30Z" fill={cloth} stroke={seam} strokeWidth="2" />
            <path d="M74 32Q76 4 110 4T146 32Q132 58 110 60 88 58 74 32Z" fill={cloth} stroke={seam} strokeWidth="3" />
            <path d="M102 58v22M118 58v22" stroke={dark ? "#ffffff66" : "#14141433"} strokeWidth="2.5" />
          </>}
    </svg>
    <span className={`absolute left-[35.455%] h-[40%] w-[29.091%] overflow-hidden rounded-sm ${kind === "tshirt" ? "top-[29.524%]" : "top-[41.905%]"}`}>{art}</span>
    </span>
  );
}
