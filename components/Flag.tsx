import type { ReactNode } from "react";
import type { Country } from "@/lib/countries";

/* Drawn here because Chrome on Windows shows flag emojis as two letters. Simplified for about 20px wide, on an 18 x 13 grid. */
const rows = (...colours: string[]) => colours.map((fill, i) => (
  <rect key={i} y={(i * 13) / colours.length} width="18" height={13 / colours.length + 0.05} fill={fill} />
));
const columns = (...colours: string[]) => colours.map((fill, i) => (
  <rect key={i} x={(i * 18) / colours.length} width={18 / colours.length + 0.05} height="13" fill={fill} />
));
const cross = (field: string, outer: string, inner?: string) => (
  <>
    <rect width="18" height="13" fill={field} />
    <path d="M6.5 0V13M0 6.5H18" stroke={outer} strokeWidth={inner ? 3.4 : 2.4} />
    {inner && <path d="M6.5 0V13M0 6.5H18" stroke={inner} strokeWidth="1.6" />}
  </>
);

const FLAGS: Record<Country, ReactNode> = {
  AT: rows("#d8232a", "#fff", "#d8232a"),
  BE: columns("#111", "#fdda24", "#ef3340"),
  BG: rows("#fff", "#00966e", "#d62612"),
  CA: <>{rows("#fff")}<path d="M0 0h4.5v13H0zM13.5 0H18v13h-4.5zM9 2.3l.7 1.3.8-.3-.4 2.2 1.1-.8.3.5 1.2-.2-.4 1.2.5.4-1.9 1.6.2.8-1.8-.3v1.9h-.6V8.7L6.9 9l.2-.8-1.9-1.6.5-.4L5.3 5l1.2.2.3-.5 1.1.8-.4-2.2.8.3z" fill="#d80621" /></>,
  HR: <>{rows("#f00", "#fff", "#171796")}<path d="M6.6 3h4.8v4.4a2.4 2.4 0 0 1-4.8 0z" fill="#fff" /><path d="M6.6 3h1.6v1.6H6.6zM9.8 3h1.6v1.6H9.8zM8.2 4.6h1.6v1.6H8.2zM6.6 6.2h1.6v1.6H6.6zM9.8 6.2h1.6v1.6H9.8zM8.2 7.8h1.6v1.6H8.2z" fill="#e00" /></>,
  CY: <>{rows("#fff")}<path d="M4.6 6.4c1.6.2 2.6-1.6 4.4-1.7 1.6 0 2.6-.8 4.8-2-.6 1.4-2 2-1.8 3-.8 1.8-3 2.4-4.4 2.2-1.4 0-2.6-.4-3-1.5z" fill="#d57800" /><path d="M6.4 9.4c1.6 1.2 3.6 1.2 5.2 0" stroke="#4e5b31" strokeWidth="1" fill="none" /></>,
  CZ: <>{rows("#fff", "#d7141a")}<path d="M0 0 9 6.5 0 13z" fill="#11457e" /></>,
  DK: cross("#c8102e", "#fff"),
  EE: rows("#0072ce", "#111", "#fff"),
  FI: cross("#fff", "#003580"),
  FR: columns("#0055a4", "#fff", "#ef4135"),
  DE: rows("#111", "#d00", "#ffce00"),
  GR: <>{rows("#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf", "#fff", "#0d5eaf")}<rect width="7.2" height="7.2" fill="#0d5eaf" /><path d="M3.6 0v7.2M0 3.6h7.2" stroke="#fff" strokeWidth="1.4" /></>,
  HU: rows("#ce2939", "#fff", "#477050"),
  IS: cross("#02529c", "#fff", "#dc1e35"),
  IE: columns("#169b62", "#fff", "#ff883e"),
  IT: columns("#009246", "#fff", "#ce2b37"),
  LV: <>{rows("#9e3039")}<rect y="5.2" width="18" height="2.6" fill="#fff" /></>,
  LI: <>{rows("#002b7f", "#ce1126")}<path d="M2.6 4.8 3 2.6l1.3 1 .9-1.5.9 1.5 1.3-1 .4 2.2z" fill="#ffd83d" /></>,
  LT: rows("#fdb913", "#006a44", "#c1272d"),
  LU: rows("#ed2939", "#fff", "#00a1de"),
  MT: <>{columns("#fff", "#cf142b")}<path d="M3.5 1.5v3M2 3h3" stroke="#96979a" strokeWidth="1" /></>,
  NL: rows("#ae1c28", "#fff", "#21468b"),
  NO: cross("#ba0c2f", "#fff", "#00205b"),
  PL: rows("#fff", "#dc143c"),
  PT: <>{rows("#f00")}<rect width="7.2" height="13" fill="#060" /><circle cx="7.2" cy="6.5" r="2.7" fill="#ffd800" /><path d="M5.9 5.2h2.6v1.7a1.3 1.3 0 0 1-2.6 0z" fill="#fff" stroke="#e00" strokeWidth=".7" /></>,
  RO: columns("#002b7f", "#fcd116", "#ce1126"),
  SK: <>{rows("#fff", "#0b4ea2", "#ee1c25")}<path d="M2.8 3h5v4.2q0 2.2-2.5 3.3-2.5-1.1-2.5-3.3z" fill="#ee1c25" stroke="#fff" strokeWidth=".7" /><path d="M5.3 4v4.5M4 5.2h2.6M3.7 6.7h3.2" stroke="#fff" strokeWidth=".8" /></>,
  SI: <>{rows("#fff", "#005da4", "#ed1c24")}<path d="M3 2.2h3.6v2.6q0 1.6-1.8 2.3Q3 6.4 3 4.8z" fill="#005da4" stroke="#ed1c24" strokeWidth=".5" /><path d="m3.5 5.5 1.3-1.9 1.3 1.9z" fill="#fff" /></>,
  ES: <>{rows("#c60b1e")}<rect y="3.250" width="18" height="6.5" fill="#ffc400" /></>,
  SE: cross("#006aa7", "#fecc00"),
  GB: <>{rows("#012169")}<path d="M0 0 18 13M18 0 0 13" stroke="#fff" strokeWidth="2.6" /><path d="M0 0 18 13M18 0 0 13" stroke="#c8102e" /><path d="M9 0V13M0 6.5H18" stroke="#fff" strokeWidth="4" /><path d="M9 0V13M0 6.5H18" stroke="#c8102e" strokeWidth="2.2" /></>,
  US: <>{rows("#fff")}<path d="M0 .5H18M0 2.5H18M0 4.5H18M0 6.5H18M0 8.5H18M0 10.5H18M0 12.5H18" stroke="#b22234" /><rect width="8" height="7" fill="#3c3b6e" /></>,
};

export default function Flag({ country, width = 18 }: { country: Country; width?: number }) {
  return (
    <svg width={width} height={Math.round((width * 13) / 18)} viewBox="0 0 18 13" preserveAspectRatio="none" aria-hidden
      className="flex-none rounded-[3px] shadow-[0_0_0_1px_#14141422]">
      {FLAGS[country]}
    </svg>
  );
}
