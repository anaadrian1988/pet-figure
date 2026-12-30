import type { GiftChoice } from "./gifts";

/**
 * What the maker prints on a gift, in mm: the size of the file they ask for. Read on 2026-12-30 from merchOne's print guides
 * and Printful's "File guidelines" (both on each product page). Outside Europe some prints are a little smaller, and the
 * design is scaled to fit: mugs 228.6 × 88.9, enamel 203.2 × 61, bowl 550 × 68, T-shirts in Canada 304.8 × 406.4.
 */
export type Print = {
  wide: number;
  high: number;
  /** What can be cut off or end up in a seam: at the sides, at the top and at the bottom. Nothing important goes there. */
  trim: readonly [sides: number, top: number, bottom: number];
  /** A round gift: how far it is around, how high its straight side is, and where the print starts on it. */
  round?: { around: number; tall: number; up: number };
  /** The other side is printed too. */
  reverse?: true;
  /** Only the picture is printed, on fabric or glass, so there is no background to colour. */
  bare?: true;
};

const wrap = (wide: number, high: number, trim: Print["trim"], across: number, tall: number, up: number): Print =>
  ({ wide, high, trim, round: { around: Math.PI * across, tall, up } });
const FULL_MUG = wrap(218, 98, [1.5, 1.5, 1.5], 80, 95, -1.5);
const TEE: Print = { wide: 355.6, high: 406.4, trim: [0, 0, 0], reverse: true, bare: true };
/** The US versions are 330.2 × 247.6 mm: almost the same shape, so the same design fits. */
const HOODIE: Print = { wide: 355.6, high: 260, trim: [0, 0, 0], reverse: true, bare: true };

const PRINTS: Record<string, Print> = {
  "mug/inside": FULL_MUG,
  "mug/classic": FULL_MUG,
  "mug/heart": wrap(200, 85, [1.5, 1.5, 1.5], 80, 95, 5),
  "mug/magic": wrap(200, 85, [1.5, 1.5, 1.5], 85, 95, 5),
  "mug/enamel": wrap(190, 63, [1.5, 1.5, 1.5], 80, 76, 7),
  // The guide's file is higher than the mug on their page (80 mm), so its edges are left free.
  "mug/porcelain": wrap(200, 85, [1.5, 4, 4], 70, 80, -2.5),
  // From Printful's template for this glass. The two ends meet at the back.
  "glass/pint": { ...wrap(243.3, 128, [2, 2, 2], 77.4, 149, 14), bare: true },
  "tshirt/washed": { ...TEE, high: 444.5 },
  tshirt: TEE,
  hoodie: HOODIE,
  "bowl/steel": wrap(575, 65, [0, 15, 10], 185, 65, 0),
  "treat-jar/bamboo": wrap(310, 110, [0, 10, 10], 100, 120, 5),
};

/** Pillows and blankets are printed to the edge, in the size that was chosen. */
export function printOf({ kind, model, size }: Pick<GiftChoice, "kind" | "model" | "size">): Print {
  const cm = size.match(/\d+/g)?.map(Number);
  if (kind === "pillow" && cm) {
    const side = cm[0] * 10;
    return { wide: side, high: side, trim: [7.5, 7.5, 7.5], ...(model === "pillow" && { reverse: true as const }) };
  }
  // It hangs upright on the site. The file for merchOne is the same one on its side, with 3 cm that folds over each edge.
  if (kind === "blanket" && cm) return { wide: cm[1] * 10 + 60, high: cm[0] * 10 + 60, trim: [30, 30, 30] };
  return PRINTS[`${kind}/${model}`] ?? PRINTS[kind] ?? TEE;
}
