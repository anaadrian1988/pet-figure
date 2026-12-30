import { Caveat } from "next/font/google";
import { useId, type ReactNode } from "react";
import { GIFT_COLOURS, type GiftColour, type GiftDrawingId } from "@/lib/gifts";

/** The name under the picture, in handwriting. The accents of every country we deliver to are in it. */
const handwriting = Caveat({ weight: "700", subsets: ["latin", "latin-ext"], preload: false });

type Paint = { hex: string; dark: boolean; id: string; back: boolean };
type Drawing = {
  /** The drawing's own coordinates: x, y, width, height. */
  view: readonly [number, number, number, number];
  /** Its width in the scene, where 390 is as wide as a phone. */
  wide: number;
  /** Hangs on the wall. Everything else stands on the table. */
  wall?: true;
  /** Where the picture goes: left, top, width, height, in %. */
  art: readonly [number, number, number, number];
  /** Where the name goes: its middle, its top and its letters, in % of the width, the height and the width. */
  name: readonly [number, number, number];
  /** Glass takes white only. */
  white?: true;
  under: (paint: Paint) => ReactNode;
  over?: (paint: Paint) => ReactNode;
};

const fill = (id: string) => `url(#${id})`;
/** Darker towards both sides, so it looks round. */
const Round = ({ id, left = 0.3, right = 0.34 }: { id: string; left?: number; right?: number }) => (
  <linearGradient id={id}>
    <stop offset="0" stopColor="#4a3018" stopOpacity={left} /><stop offset=".2" stopColor="#4a3018" stopOpacity=".03" />
    <stop offset=".62" stopColor="#4a3018" stopOpacity="0" /><stop offset="1" stopColor="#4a3018" stopOpacity={right} />
  </linearGradient>
);
const Shadow = ({ id, ...at }: { id: string; cx: number; cy: number; rx: number; ry: number }) => (
  <>
    <defs><radialGradient id={`${id}s`}><stop offset="0" stopColor="#2b1a0a" stopOpacity=".55" /><stop offset="1" stopColor="#2b1a0a" stopOpacity="0" /></radialGradient></defs>
    <ellipse {...at} fill={fill(`${id}s`)} />
  </>
);

const MUG = "M14 20V168Q14 190 38 190H142Q166 190 166 168V20Z";
const mug = (handle: string, whole: boolean): Pick<Drawing, "view" | "wide" | "art" | "name" | "under" | "over"> => ({
  view: [0, 0, 236, 200], wide: 208, art: [10, 14, 57, 59], name: [38, 75, 11],
  under: ({ hex, id }) => <>
    <Shadow id={id} cx={112} cy={190} rx={112} ry={13} />
    <path d={handle} fill="none" stroke="#a8967c" strokeOpacity=".7" strokeWidth="18.5" strokeLinejoin="round" />
    <path d={handle} fill="none" stroke={hex} strokeWidth="16" strokeLinejoin="round" />
    <path d={MUG} fill={whole ? hex : "#fff"} />
  </>,
  over: ({ hex, id, dark }) => <>
    <defs><Round id={id} /></defs>
    <path d={MUG} fill={fill(id)} />
    <ellipse cx="90" cy="20" rx="76" ry="10" fill={hex} />
    <ellipse cx="90" cy="21.500" rx="70" ry="7" fill="#3a240c" fillOpacity=".16" />
    <ellipse cx="90" cy="20" rx="75.500" ry="10" fill="none" stroke="#fff" strokeOpacity={dark && whole ? 0.35 : 1} strokeWidth="2.500" />
  </>,
});
const HANDLE = "M160 54h16a34 40 0 0 1 0 84h-16";

const ENAMEL = "M13 22L18 182Q19 191 28 191H152Q161 191 162 182L167 22Z";
const enamelRim = "#2b2a2d";

/** A glass seen from the front: its outline, what is in it, and the light on it. */
const glass = (outline: string, drink: string, [cx, cy, rx, ry]: readonly number[], colour: string, light: string, rim: readonly number[]) => function under({ id }: Paint) {
  return <>
  <Shadow id={id} cx={cx} cy={rim[3]} rx={rx * 1.05} ry={9} />
  <path d={`${outline}Z`} fill="#fff" fillOpacity=".34" />
  <path d={drink} fill={colour} fillOpacity=".88" />
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" fillOpacity=".28" />
  <path d={outline} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="2.500" />
  <path d={light} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeOpacity=".5" />
  <ellipse cx={rim[0]} cy={rim[1]} rx={rim[2]} ry="5.500" fill="none" stroke="#fff" strokeWidth="2.500" />
</>;
};

/** Folds and shade on cloth, light on dark fabric and dark on light. */
const Cloth = ({ shape, folds, seams, hex, dark, id }: Paint & { shape: string; folds: string; seams: string }) => {
  const [ink, strength] = dark ? ["#fff", 0.16] : ["#3a240c", 0.13];
  return <>
    <defs>
      <linearGradient id={id}>
        <stop offset="0" stopColor={ink} stopOpacity={strength * 0.6} /><stop offset=".35" stopColor={ink} stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity={dark ? 0.35 : 0.13} />
      </linearGradient>
      <filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.300" /></filter>
      <clipPath id={`${id}c`}><path d={shape} /></clipPath>
    </defs>
    <path d={shape} fill={hex} />
    <g clipPath={fill(`${id}c`)} fill="none" stroke={ink} strokeLinecap="round">
      <path d={shape} fill={fill(id)} stroke="none" />
      <path d={folds} filter={fill(`${id}b`)} strokeOpacity={strength * 0.5} strokeWidth="6" />
      <path d={seams} strokeOpacity={strength * 1.4} strokeWidth="1.200" />
    </g>
  </>;
};

const tee = (shape: string, folds: string, seams: string) => function under(paint: Paint) {
  return <>
  <path d="M110 12V2q0-5 5-6 6-2 5-8-2-6-9-5-5 1-6 5" fill="none" stroke="#8d8a85" strokeWidth="2.500" strokeLinecap="round" />
  {paint.back
    ? <path d="M76 16Q110 8 144 16L144 24 76 24Z" fill={paint.hex} />
    : <path d="M76 16Q110 4 144 16 128 31 110 31T76 16Z" fill={paint.dark ? "#0f0e0d" : "#e2dccf"} />}
  <path d="M82 19Q110 8 138 19" fill="none" stroke="#b98a55" strokeWidth="5" strokeLinecap="round" />
  <Cloth {...paint} shape={paint.back ? shape.replace("M76 16Q92 31 110 31T144 16", "M76 16Q92 20 110 20T144 16") : shape} folds={folds} seams={seams} />
  <path d={paint.back ? "M76 16Q92 20 110 20T144 16M72 20Q92 26 110 26T148 20" : "M76 16Q92 31 110 31T144 16M71 18Q90 38 110 38T149 18"}
    fill="none" stroke={paint.dark ? "#fff" : "#3a240c"} strokeOpacity={paint.dark ? 0.26 : 0.21} strokeWidth="1.200" />
</>;
};
const SHIRT = { view: [0, -22, 220, 232], wide: 232, wall: true, art: [28, 27, 44, 44], name: [50, 71.5, 7.5] } as const;

const HOODIE = "M80 28Q120 46 160 28L186 38Q202 44 207 62L227 178Q214 188 199 186L181 100Q178 150 181 206 120 214 59 206 62 150 59 100L41 186Q26 188 13 178L33 62Q38 44 54 38Z";
const HOOD = "M78 30Q76-10 120-12 164-10 162 30 146 50 120 56 94 50 78 30Z";

const PILLOW = "M12 12Q120 28 228 12 213 120 228 228 120 212 12 228 27 120 12 12Z";
const BLANKET = "M10 16Q80 8 150 15T290 14Q296 60 291 112T288 172L252 203Q200 197 150 203T12 200Q5 150 10 108T10 16Z";
const BOWL = "M28 22L10 116Q9 126 20 126H240Q251 126 250 116L232 22Z";
const JAR = "M12 46Q12 38 22 38H138Q148 38 148 46V190Q148 206 130 206H30Q12 206 12 190Z";

const DRAWINGS: Record<GiftDrawingId, Drawing> = {
  mug: mug(HANDLE, true),
  "mug-inside": mug(HANDLE, false),
  "heart-mug": mug("M162 66C176 40 204 48 202 74 200 102 176 118 162 136", false),
  enamel: {
    view: [0, 0, 236, 200], wide: 208, art: [10, 16, 57, 57], name: [38, 74, 11],
    under: ({ id }) => <>
      <Shadow id={id} cx={112} cy={190} rx={112} ry={13} />
      <path d="M164 52q42-6 42 40t-42 54" fill="none" stroke={enamelRim} strokeWidth="13" strokeLinecap="round" />
      <path d="M164 52q42-6 42 40t-42 54" fill="none" stroke="#fbfaf6" strokeWidth="8" strokeLinecap="round" />
      <path d={ENAMEL} fill="#fbfaf6" />
    </>,
    over: ({ id }) => <>
      <defs><Round id={id} /></defs>
      <path d={ENAMEL} fill={fill(id)} />
      <path d="M18 184Q19 191 28 191H152Q161 191 162 184" fill="none" stroke={enamelRim} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="90" cy="21" rx="77" ry="10" fill="#e9e4da" stroke={enamelRim} strokeWidth="5" />
    </>,
  },
  whiskey: {
    view: [0, 0, 160, 179], wide: 172, art: [20, 34, 60, 42], name: [50, 76, 10], white: true,
    under: glass("M10 8L20 158Q21 172 36 172H124Q139 172 140 158L150 8", "M13.500 58L20 150Q21 158 32 158H128Q139 158 140 150L146.500 58Z", [80, 58, 66.5, 6], "#b5651d", "M22 18L31 148", [80, 9, 70, 172]),
  },
  can: {
    view: [0, 0, 160, 227], wide: 136, art: [17, 32, 66, 43], name: [50, 76, 13], white: true,
    under: glass("M28 8Q30 18 20 30 14 38 14 48V196Q14 218 36 220H124Q146 218 146 196V48Q146 38 140 30 130 18 132 8", "M17 62V194Q17 208 34 209H126Q143 208 143 194V62Z", [80, 62, 63, 6], "#8a5a34", "M25 52V190", [80, 8, 52, 220]),
  },
  pint: {
    view: [0, 0, 160, 228], wide: 138, art: [21, 34, 58, 40], name: [50, 75, 12], white: true,
    under: glass("M10 8L26 206Q27 220 42 220H118Q133 220 134 206L150 8", "M13.500 52L25.500 198Q26 208 38 208H122Q134 208 134.500 198L146.500 52Z", [80, 52, 66.500, 6], "#d08a1f", "M23 20L36 190", [80, 9, 70, 220]),
  },
  wine: {
    view: [0, 0, 180, 206], wide: 164, art: [22, 40, 56, 36], name: [50, 77, 9.5], white: true,
    under: glass("M34 8C8 54 2 104 18 154Q30 198 66 199H114Q150 198 162 154C178 104 172 54 146 8", "M11 88Q8 122 20 153 31 190 66 191H114Q149 190 160 153 172 122 169 88Z", [90, 88, 79, 8], "#7d1f33", "M30 40Q14 88 24 132", [90, 9, 56, 199]),
  },
  tee: { ...SHIRT, under: tee("M76 16Q92 31 110 31T144 16L174 26Q188 31 195 45L212 84Q196 95 179 98L166 76Q163 128 168 199Q139 205 110 205T52 199Q57 128 54 76L41 98Q24 95 8 84L25 45Q32 31 46 26Z",
    "M56 82Q66 96 84 98M164 82Q156 98 140 102M60 196Q66 172 62 150M158 198Q150 176 154 146M96 206Q92 192 97 178M36 44Q46 62 43 82M186 46Q176 62 178 84", "M54 194Q82 200 110 200T166 194M12 80Q27 90 43 93M208 80Q194 90 177 93") },
  fitted: { ...SHIRT, wide: 222, under: tee("M76 16Q92 31 110 31T144 16L168 25Q180 30 186 42L200 72Q186 82 171 84L160 68Q149 112 160 199Q136 206 110 206T60 199Q71 112 60 68L49 84Q34 82 20 72L34 42Q40 30 52 25Z",
    "M64 78Q74 92 90 93M156 78Q148 93 132 97M68 190Q74 166 69 142M152 192Q145 168 150 140", "M61 194Q84 201 110 201T159 194M24 68Q36 77 50 79M196 68Q184 77 170 79") },
  boxy: { ...SHIRT, wide: 244, under: tee("M76 16Q92 31 110 31T144 16L178 25Q194 31 200 46L217 98Q200 108 182 109L173 88Q170 130 173 193Q142 200 110 200T47 193Q50 130 47 88L38 109Q20 108 3 98L20 46Q26 31 42 25Z",
    "M50 92Q62 108 82 110M170 92Q160 108 142 112M56 190Q63 168 58 148M164 192Q156 170 160 144M32 48Q44 70 40 94M190 48Q178 70 182 96", "M48 187Q80 194 110 194T172 187M7 94Q22 103 39 104M213 94Q198 103 181 104") },
  hoodie: {
    view: [0, -16, 240, 236], wide: 240, wall: true, art: [30, 35, 40, 31], name: [50, 66.5, 6.2],
    under: (paint) => {
      const [ink, strength] = paint.dark ? ["#fff", 0.17] : ["#3a240c", 0.15];
      return <>
        <Cloth {...paint} shape={HOODIE} folds="M60 100Q70 112 88 112M180 100Q172 114 154 116M42 70Q50 92 40 120M198 70Q190 94 200 124M34 140Q42 150 36 164"
          seams="M58 194Q120 202 182 194M15 168Q29 177 44 175M225 168Q211 177 196 175M59 100Q56 84 61 66M181 100Q184 84 179 66" />
        {!paint.back && <path d="M85 156H155Q158 156 160 159L171 188Q120 195 69 188L80 159Q82 156 85 156Z" fill={ink} fillOpacity={strength * 0.22} stroke={ink} strokeOpacity={strength * 1.5} strokeWidth="1.300" />}
        <path d={HOOD} fill={paint.hex} />
        <path d={HOOD} fill={fill(paint.id)} stroke={ink} strokeOpacity={strength * 1.2} strokeWidth="1.200" />
        {!paint.back && <>
          <path d="M92 28Q92 2 120 0 148 2 148 28 136 42 120 47 104 42 92 28Z" fill="#000" fillOpacity={paint.dark ? 0.5 : 0.3} />
          <path d="M109 50Q107 56 108 63M131 50Q133 56 132 61" fill="none" stroke={paint.dark ? "#d9d5cc" : "#fff"} strokeWidth="2.600" strokeLinecap="round" />
        </>}
      </>;
    },
  },
  pillow: {
    view: [0, 0, 240, 240], wide: 200, art: [17, 14, 66, 62], name: [50, 76, 9],
    under: ({ id }) => <>
      <Shadow id={id} cx={120} cy={226} rx={116} ry={13} />
      <defs><radialGradient id={id}><stop offset=".45" stopColor="#fff" /><stop offset="1" stopColor="#ddd3c1" /></radialGradient></defs>
      <path d={PILLOW} fill={fill(id)} />
    </>,
  },
  blanket: {
    view: [0, 0, 300, 214], wide: 300, wall: true, art: [28, 9, 44, 62], name: [50, 73, 7.5],
    under: (paint) => <>
      <Cloth {...paint} hex="#fdfaf3" shape={BLANKET} folds="M46 14Q38 70 50 118T44 200M108 16Q118 70 104 120T112 200M204 16Q194 74 208 124T200 200M258 16Q266 70 252 118T256 196" seams="M20 26Q84 18 150 25T280 24M20 191Q84 184 150 193T246 193" />
      <path d="M288 172L252 203Q250 184 258 176T288 172Z" fill="#cfc4b1" />
    </>,
  },
  bowl: {
    view: [0, 0, 260, 140], wide: 246, art: [29, 25, 42, 48], name: [50, 73, 8.5],
    under: ({ id }) => <><Shadow id={id} cx={130} cy={130} rx={130} ry={9} /><path d={BOWL} fill="#fff" /></>,
    over: ({ id }) => <>
      <defs><Round id={id} left={0.34} right={0.38} /></defs>
      <path d={BOWL} fill={fill(id)} />
      <path d="M11 116Q10 128 20 129H240Q250 128 249 116" fill="none" stroke="#2b2a2d" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="130" cy="22" rx="102" ry="14" fill="#8f9092" stroke="#d9dadb" strokeWidth="4" />
      <ellipse cx="130" cy="26" rx="88" ry="8" fill="#5e5f61" fillOpacity=".55" />
    </>,
  },
  jar: {
    view: [0, 0, 160, 212], wide: 146, art: [15, 25, 70, 47], name: [50, 73, 14],
    under: ({ id }) => <><Shadow id={id} cx={80} cy={205} rx={84} ry={8} /><path d={JAR} fill="#fff" /></>,
    over: ({ id }) => <>
      <defs><Round id={id} /></defs>
      <path d={JAR} fill={fill(id)} />
      <path d="M8 20Q8 12 18 12H142Q152 12 152 20V36Q152 42 144 42H16Q8 42 8 36Z" fill="#d3a56a" />
      <path d="M8 20Q8 12 18 12H142Q152 12 152 20V36Q152 42 144 42H16Q8 42 8 36Z" fill={fill(id)} />
      <path d="M14 22H146M14 31H146" stroke="#8a5f2c" strokeOpacity=".28" strokeWidth="1.200" />
    </>,
  },
};

export const giftWidth = (drawing: GiftDrawingId) => DRAWINGS[drawing].wide;
export const hangs = (drawing: GiftDrawingId) => !!DRAWINGS[drawing].wall;
/** Width against height, of the drawing and of the space for the picture. */
export const giftRatio = (drawing: GiftDrawingId) => DRAWINGS[drawing].view[2] / DRAWINGS[drawing].view[3];
export const artRatio = (drawing: GiftDrawingId) => giftRatio(drawing) * DRAWINGS[drawing].art[2] / DRAWINGS[drawing].art[3];
export const printsWhite = (drawing: GiftDrawingId, colour: GiftColour | "") => !!DRAWINGS[drawing].white || (!!colour && drawing !== "mug-inside" && "dark" in GIFT_COLOURS[colour]);

/**
 * A drawing of the gift, as wide as the space it gets, until there are photos of the real products.
 * `children` is the picture on it. `around` repeats the picture, for one that goes all the way round.
 */
export default function GiftDrawing({ drawing, colour = "", name = "", back = false, around = false, children }: {
  drawing: GiftDrawingId; colour?: GiftColour | ""; name?: string; back?: boolean; around?: boolean; children?: ReactNode;
}) {
  const id = useId();
  const { view, art, name: [middle, top, letters], under, over } = DRAWINGS[drawing];
  const white = printsWhite(drawing, colour);
  const paint: Paint = { hex: GIFT_COLOURS[colour || "White"].hex, dark: !!colour && "dark" in GIFT_COLOURS[colour], id, back };
  const layer = (part: ReactNode) => <svg viewBox={view.join(" ")} className="absolute inset-0 size-full overflow-visible" aria-hidden>{part}</svg>;
  const [left, high, width, height] = art;
  return (
    <span className="@container relative block w-full" style={{ aspectRatio: view[2] / view[3] }}>
      <span className={`absolute inset-0 ${DRAWINGS[drawing].wall ? "drop-shadow-[5px_9px_8px_#3a240c59]" : ""}`}>{layer(under(paint))}</span>
      {/* All around: only what is in front of the mug shows, not what goes round its sides. */}
      <span className="absolute inset-0" style={around ? { clipPath: "inset(0 30% 0 6.5%)" } : undefined}>
        {(around ? [-1, 0, 1] : [0]).map((step) => (
          <span key={step} className="absolute" style={{ left: `${left + step * width * 0.8}%`, top: `${high}%`, width: `${width}%`, height: `${height}%` }}>{children}</span>
        ))}
      </span>
      {name && (
        <span className={`${handwriting.className} absolute w-[88%] -translate-x-1/2 text-center leading-[1.1] whitespace-nowrap`}
          style={{ left: `${middle}%`, top: `${top}%`, color: white ? "#fff" : "#2b2723", fontSize: `${letters * Math.min(1, 11 / name.length)}cqw` }}>
          {name}
        </span>
      )}
      {over && <span className="absolute inset-0">{layer(over(paint))}</span>}
    </span>
  );
}
