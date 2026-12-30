/** Every shape is drawn in its own box, `size` wide and high. A picture can be cut to it, or it goes on the gift in a colour. */
type Shape = { name: string; size: readonly [number, number]; path: string; /** Drawn over it in white. */ lines?: string };

/** Corners made round, `r` from each corner. */
function rounded(points: readonly (readonly [number, number])[], r: number) {
  const near = ([x, y]: readonly [number, number], [a, b]: readonly [number, number]) => {
    const step = Math.min(0.5, r / Math.hypot(a - x, b - y));
    return `${(x + (a - x) * step).toFixed(1)} ${(y + (b - y) * step).toFixed(1)}`;
  };
  return points.map((point, i) => {
    const before = points[(i + points.length - 1) % points.length];
    const after = points[(i + 1) % points.length];
    return `${i ? "L" : "M"}${near(point, before)}Q${point[0].toFixed(1)} ${point[1].toFixed(1)} ${near(point, after)}`;
  }).join("") + "Z";
}
const around = (count: number, radius: (i: number) => number, turn = -Math.PI / 2, middle = 50) => Array.from({ length: count }, (_, i) => {
  const angle = turn + (i / count) * Math.PI * 2;
  return [middle + radius(i) * Math.cos(angle), middle + radius(i) * Math.sin(angle)] as const;
});
const petals = (count: number) => {
  const [first, ...rest] = around(count, () => 40);
  const r = (40 * Math.sin(Math.PI / count) * 1.06).toFixed(1);
  return `M${first.map((n) => n.toFixed(1)).join(" ")}${[...rest, first].map((point) => `A${r} ${r} 0 0 1 ${point.map((n) => n.toFixed(1)).join(" ")}`).join("")}Z`;
};
const oval = (x: number, y: number, a: number, b = a) => `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}Z`;

export const SHAPES = {
  heart: { name: "Heart", size: [100, 92], path: "M50 91C18 68 1 50 1 28 1 12 13 1 27 1 38 1 46 7 50 16 54 7 62 1 73 1 87 1 99 12 99 28 99 50 82 68 50 91Z" },
  circle: { name: "Circle", size: [100, 100], path: oval(50, 50, 50) },
  square: { name: "Square", size: [100, 100], path: rounded([[0, 0], [100, 0], [100, 100], [0, 100]], 12) },
  arch: { name: "Arch", size: [76, 100], path: "M0 100V38A38 38 0 0 1 76 38V100Z" },
  oval: { name: "Oval", size: [76, 100], path: oval(38, 50, 38, 50) },
  star: { name: "Star", size: [100, 96], path: rounded(around(10, (i) => (i % 2 ? 27 : 52), -Math.PI / 2, 50).map(([x, y]) => [x, y + 3] as const), 9) },
  flower: { name: "Flower", size: [100, 100], path: petals(8) },
  cloud: { name: "Cloud", size: [132, 88], path: "M30 87A29 29 0 0 1 24 30 36 36 0 0 1 88 20 28 28 0 0 1 108 38 25 25 0 0 1 106 87Z" },
  paw: { name: "Paw", size: [100, 94], path: `M50 42C66 42 84 62 84 77 84 89 75 95 65 92 56 89 44 89 35 92 25 95 16 89 16 77 16 62 34 42 50 42Z${oval(13, 42, 12, 16)}${oval(36, 19, 13, 18)}${oval(64, 19, 13, 18)}${oval(87, 42, 12, 16)}` },
  bone: { name: "Bone", size: [180, 88], path: "M44 28H136A22 22 0 1 1 168 44 22 22 0 1 1 136 60H44A22 22 0 1 1 12 44 22 22 0 1 1 44 28Z" },
  fish: { name: "Fish", size: [120, 70], path: "M2 35C20 4 62-4 88 26L112 6C116 3 119 6 118 11L110 35 118 59C119 64 116 67 112 64L88 44C62 74 20 66 2 35Z", lines: oval(24, 29, 2.5) },
  ball: { name: "Ball", size: [100, 100], path: oval(50, 50, 50), lines: "M14 16C40 34 40 66 14 84M86 16C60 34 60 66 86 84" },
  crown: { name: "Crown", size: [100, 74], path: rounded([[2, 14], [28, 38], [50, 0], [72, 38], [98, 14], [88, 73], [12, 73]], 5) },
  sparkle: { name: "Sparkle", size: [100, 100], path: "M50 0C54 34 66 46 100 50 66 54 54 66 50 100 46 66 34 54 0 50 34 46 46 34 50 0Z" },
} as const satisfies Record<string, Shape>;
export type ShapeId = keyof typeof SHAPES;

/** What a picture can be cut to, in the order they are shown. */
export const CUTS = ["heart", "circle", "square", "arch", "oval", "star", "flower", "cloud", "paw"] as const satisfies readonly ShapeId[];
/** The little things that go beside a picture. */
export const STICKERS = ["paw", "heart", "bone", "fish", "ball", "star", "crown", "sparkle", "flower", "cloud"] as const satisfies readonly ShapeId[];

const paths = new Map<string, Path2D>();
export function pathOf(id: ShapeId, part: "path" | "lines" = "path") {
  const text = (SHAPES[id] as Shape)[part];
  if (!text) return null;
  const known = paths.get(text) ?? new Path2D(text);
  paths.set(text, known);
  return known;
}
