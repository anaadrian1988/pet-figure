import { openImage, type Face } from "./findFaces";
import { PENCIL } from "./gifts";
import { makePicture } from "./portraitPictures";
import { getPortrait, scenesOf } from "./portraits";

const SIZE = 520;
type Head = { x: number; y: number; r: number };

const square = () => {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width: SIZE, height: SIZE });
  return [canvas, canvas.getContext("2d", { willReadFrequently: true })!] as const;
};

/**
 * Everyone who goes on the gift, in one square: as they are in the photo, or side by side when they come from
 * different photos. It is clear where no photo reaches. Also says where each head is in it.
 */
async function together(faces: readonly Face[]) {
  const [canvas, pen] = square();
  const heads: Head[] = [];
  const draw = async ({ photo }: Face, scale: number, left: number, top: number) =>
    pen.drawImage(await openImage(photo.src), left, top, photo.width * scale, photo.height * scale);

  if (faces.every(({ photo }) => photo.src === faces[0].photo.src)) {
    const edge = (side: 1 | -1, key: "x" | "y") => faces.map((face) => side * (face[key] + (side * face.size) / 2));
    const [left, top] = [-Math.max(...edge(-1, "x")), -Math.max(...edge(-1, "y"))];
    const [right, bottom] = [Math.max(...edge(1, "x")), Math.max(...edge(1, "y"))];
    const side = Math.max(right - left, (bottom - top) * 1.12) * 1.14;
    const scale = SIZE / side;
    // A little more room below, for the neck and shoulders.
    const from = { x: (left + right) / 2 - side / 2, y: (top + bottom) / 2 - side * 0.46 };
    await draw(faces[0], scale, -from.x * scale, -from.y * scale);
    for (const { x, y, size } of faces) heads.push({ x: (x - from.x) * scale, y: (y - from.y) * scale, r: (size * scale) / 2 });
  } else {
    const wide = SIZE / faces.length;
    for (const [i, face] of faces.entries()) {
      const r = wide * 0.45;
      const scale = (r * 2) / face.size;
      const head = { x: wide * (i + 0.5), y: SIZE * 0.46, r };
      pen.save();
      pen.beginPath();
      pen.rect(wide * i, 0, wide, SIZE);
      pen.clip();
      await draw(face, scale, head.x - face.x * scale, head.y - face.y * scale);
      pen.restore();
      heads.push(head);
    }
  }
  return { canvas, pen, heads };
}

/** A soft blur, by hand because Safari has none for a canvas: each value becomes the average of its neighbours, three times over. */
function blur(values: Float32Array, radius: number) {
  let from: Float32Array = values;
  let to: Float32Array = new Float32Array(values.length);
  for (let pass = 0; pass < 6; pass++) {
    const [step, line] = pass % 2 ? [SIZE, 1] : [1, SIZE];
    for (let i = 0; i < SIZE; i++) {
      const start = i * line;
      const at = (n: number) => from[start + Math.min(SIZE - 1, Math.max(0, n)) * step];
      let sum = 0;
      for (let n = -radius; n <= radius; n++) sum += at(n);
      for (let n = 0; n < SIZE; n++) {
        to[start + n * step] = sum / (radius * 2 + 1);
        sum += at(n + radius + 1) - at(n - radius);
      }
    }
    [from, to] = [to, from === values ? new Float32Array(values.length) : from];
  }
  return from;
}

const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));

/** Coloured pencil on a clear background: darker lines where the picture changes, strokes over the rest, and a loose edge around each head. */
function pencil(pen: CanvasRenderingContext2D, heads: readonly Head[]) {
  const picture = pen.getImageData(0, 0, SIZE, SIZE);
  const { data } = picture;
  const light = new Float32Array(SIZE * SIZE);
  const inside = new Float32Array(SIZE * SIZE);
  // 1 in the photo and 0 beyond it, where the drawing is loose too.
  const photo = blur(light.map((_, i) => data[i * 4 + 3] / 255), 7);
  const used: number[] = [];
  for (let i = 0; i < light.length; i++) {
    const [x, y] = [i % SIZE, Math.floor(i / SIZE)];
    light[i] = 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2];
    for (const { x: middle, y: top, r } of heads) {
      const away = Math.hypot((x - middle) / (r * 1.04), (y - top) / (r * (y > top ? 1.5 : 1.06)));
      inside[i] = Math.max(inside[i], clamp((1.12 - away) / 0.24));
    }
    inside[i] *= clamp(photo[i] * 2 - 1) * clamp((SIZE - y) / 90) * clamp(Math.min(x, y, SIZE - x) / 24);
    if (inside[i] > 0.5 && i % 7 === 0) used.push(light[i]);
  }
  used.sort((a, b) => a - b);
  // Use the full range from dark to light, also for a dim photo.
  const dark = used[Math.floor(used.length * 0.02)] ?? 0;
  const range = Math.max(40, (used[Math.floor(used.length * 0.98)] ?? 255) - dark);
  const even = (value: number) => 255 * clamp((value - dark) / range) ** 0.82;
  for (let i = 0; i < light.length; i++) light[i] = even(light[i]);
  const soft = blur(light, 4);
  for (let i = 0; i < light.length; i++) {
    const [x, y] = [i % SIZE, Math.floor(i / SIZE)];
    const m = inside[i];
    const stroke = Math.sin((x * 0.62 + y) * 0.86 + Math.sin(x * 0.036 + y * 0.022) * 2.2 + Math.sin(y * 0.086) * 0.8) * 0.5 + 0.5;
    const line = Math.min(1, light[i] / Math.max(1, soft[i])) ** 1.6;
    const grain = 1 - (1 - light[i] / 255) * (0.18 + 0.5 * stroke);
    const colours = [0, 1, 2].map((c) => even(data[i * 4 + c]));
    const grey = (colours[0] + colours[1] + colours[2]) / 3;
    colours.forEach((value, c) => {
      data[i * 4 + c] = clamp((255 - (255 - (grey + (value - grey) * 1.3)) * 0.66) * (0.4 + 0.6 * grain) * (0.22 + 0.78 * line), 18, 255);
    });
    // Quite clear away from the heads, or a faint square is printed around them.
    data[i * 4 + 3] = 255 * Math.min(clamp(m * 6), clamp((m - 0.2) * 1.6 + (stroke - 0.5) * (m > 0.93 ? 0 : 0.75)));
  }
  pen.putImageData(picture, 0, 0);
}

/**
 * PLACEHOLDER for the AI: the chosen faces from the visitor's own photo, as a drawing or with a theme's tint and emoji.
 * It costs nothing and sends nothing. When the prompts are ready, this is the one function to replace, by a request that
 * goes through lib/guard.
 */
export async function makeGiftPicture(faces: readonly Face[], style: string): Promise<string> {
  const { canvas, pen, heads } = await together(faces);
  const theme = style !== PENCIL && getPortrait(style);
  if (theme) {
    pen.globalCompositeOperation = "destination-over";
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, SIZE, SIZE);
    return makePicture(canvas.toDataURL("image/jpeg", 0.92), scenesOf(theme)[0], true);
  }
  pencil(pen, heads);
  // Smaller where the browser can (Chrome, Firefox); Safari answers with a PNG, which is clear too.
  return canvas.toDataURL("image/webp", 0.88);
}
