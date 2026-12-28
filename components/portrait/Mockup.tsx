/* eslint-disable @next/next/no-img-element -- the visitor's own picture, only in this tab */
import { useId } from "react";

export type MockupKind = "digital" | "pillow" | "mug" | "tshirt" | "hoodie" | "card";

const soft = "drop-shadow-[0_10px_14px_#3a240e30]";

/** Simple drawings until there are real product photos to put the picture in. */
export default function Mockup({ kind, src, dark = false }: { kind: MockupKind; src: string; dark?: boolean }) {
  const clip = useId();
  if (kind === "digital") return <img src={src} alt="" className={`h-[84%] w-auto rounded-[6px] ${soft}`} />;
  if (kind === "card") return (
    <span className={`relative block h-[76%] ${soft}`}>
      <span className="absolute inset-0 origin-left skew-y-6 rounded-[4px] bg-[#e9dfcd]" />
      <span className="relative block h-full rounded-[4px] bg-white p-[5%]"><img src={src} alt="" className="h-full w-auto" /></span>
    </span>
  );
  if (kind === "pillow") return (
    <svg viewBox="0 0 200 200" className={`h-[86%] ${soft}`} aria-hidden>
      <clipPath id={clip}><path d="M14 14Q100 30 186 14Q172 100 186 186Q100 172 14 186Q28 100 14 14Z" /></clipPath>
      <image href={src} width="200" height="200" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} />
      <path d="M14 14Q100 30 186 14Q172 100 186 186Q100 172 14 186Q28 100 14 14Z" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" />
    </svg>
  );
  if (kind === "mug") return (
    <svg viewBox="0 0 220 190" className={`h-[80%] ${soft}`} aria-hidden>
      <path d="M158 52h18a34 40 0 0 1 0 82h-18" fill="none" stroke="#fff" strokeWidth="15" />
      <path d="M22 18h140v140q0 18-18 18H40q-18 0-18-18Z" fill="#fff" />
      <clipPath id={clip}><rect x="42" y="34" width="92" height="122" rx="3" /></clipPath>
      <image href={src} x="42" y="34" width="92" height="122" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} />
      <ellipse cx="92" cy="18" rx="70" ry="7" fill="#efe7da" />
    </svg>
  );
  const cloth = dark ? "#23211f" : "#fff";
  const seam = dark ? "#ffffff22" : "#1414141c";
  return (
    <svg viewBox="0 0 220 210" className={`h-[92%] ${soft}`} aria-hidden>
      {kind === "tshirt"
        ? <path d="M78 14Q110 34 142 14L206 48 186 88 164 78V200H56V78L34 88 14 48Z" fill={cloth} stroke={seam} strokeWidth="2" />
        : <>
            <path d="M74 30L38 48 8 176l28 8 20-74V202H164V110l20 74 28-8L182 48 146 30Z" fill={cloth} stroke={seam} strokeWidth="2" />
            <path d="M74 32Q76 4 110 4T146 32Q132 58 110 60 88 58 74 32Z" fill={cloth} stroke={seam} strokeWidth="3" />
            <path d="M102 58v22M118 58v22" stroke={dark ? "#ffffff66" : "#14141433"} strokeWidth="2.5" />
          </>}
      <clipPath id={clip}><rect x="78" y={kind === "tshirt" ? 62 : 88} width="64" height="84" rx="2" /></clipPath>
      <image href={src} x="78" y={kind === "tshirt" ? 62 : 88} width="64" height="84" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} />
    </svg>
  );
}
