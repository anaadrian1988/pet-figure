import type { FaceDetector } from "@mediapipe/tasks-vision";
import { loadDetector, LABELS } from "./detectSubject";

/** A photo the visitor added. It stays in this tab. */
export type Photo = { src: string; width: number; height: number };
/** One head: the middle and the size of the circle around it, in the photo's own pixels. `thumb` is a small round picture of it. */
export type Face = { id: string; photo: Photo; x: number; y: number; size: number; thumb: string };
type Circle = Pick<Face, "x" | "y" | "size">;

/** More than this doesn't fit on a gift. */
export const MAX_FACES = 8;
const MIN_FACE = 0.5;
/** Up close almost anything round looks a little like a face, such as a Christmas bauble. */
const MIN_FACE_CLOSE = 0.75;
const MIN_PET = 0.4;

let faces: Promise<FaceDetector> | null = null;
function loadFaces() {
  faces ??= (async () => {
    const { FilesetResolver, FaceDetector } = await import("@mediapipe/tasks-vision");
    return FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks("/mediapipe/wasm"), {
      baseOptions: { modelAssetPath: "/mediapipe/blaze_face_short_range.tflite", delegate: "CPU" },
      runningMode: "IMAGE", minDetectionConfidence: MIN_FACE,
    });
  })().catch((err) => {
    faces = null; // allow a retry with the next photo
    throw err;
  });
  return faces;
}

export async function openImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  return [canvas, canvas.getContext("2d", { willReadFrequently: true })!] as const;
}

/** The whole photo, then closer and closer parts of it, because the finder misses faces that are small in the picture. */
function* parts(width: number, height: number) {
  for (const count of [1, 2, 3]) {
    const size = count === 1 ? Math.max(width, height) : (Math.min(width, height) * 1.5) / count;
    const across = count === 1 ? 1 : Math.ceil(width / (size * 0.66));
    const down = count === 1 ? 1 : Math.ceil(height / (size * 0.66));
    for (let row = 0; row < down; row++) for (let column = 0; column < across; column++) {
      yield { x: across > 1 ? (column * (width - size)) / (across - 1) : 0, y: down > 1 ? (row * (height - size)) / (down - 1) : 0, size };
    }
  }
}

const same = (a: Circle, b: Circle) => Math.hypot(a.x - b.x, a.y - b.y) < Math.max(a.size, b.size) * 0.45;

/**
 * Finds the people and pets in a photo, in the visitor's own browser (MediaPipe, Apache 2.0). It costs nothing and the
 * photo isn't sent anywhere. People are found by their face; a pet's head is estimated from the top of its body.
 */
export async function findFaces(photo: Photo): Promise<Circle[]> {
  const [image, people, animals] = await Promise.all([openImage(photo.src), loadFaces(), loadDetector()]);
  const { width, height } = photo;
  const found: (Circle & { score: number })[] = [];
  const add = (circle: Circle, score: number) => {
    const double = found.findIndex((other) => same(circle, other));
    if (double < 0) found.push({ ...circle, score });
    else if (score > found[double].score) found[double] = { ...circle, score };
  };
  const [canvas, pen] = canvasOf(320, 320);
  for (const { x, y, size } of parts(width, height)) {
    const scale = 320 / size;
    pen.fillRect(0, 0, 320, 320);
    pen.drawImage(image, -x * scale, -y * scale, width * scale, height * scale);
    for (const { boundingBox: box, categories: [{ score }] } of people.detect(canvas).detections) {
      if (!box) continue;
      // The finder's box runs from the brows to the chin. The circle also takes in the hair.
      const circle = { x: x + (box.originX + box.width / 2) / scale, y: y + (box.originY + box.height * 0.42) / scale, size: (box.width * 1.62) / scale };
      if (size >= Math.max(width, height) || score >= MIN_FACE_CLOSE) add(circle, score);
    }
  }
  for (const { boundingBox: box, categories: [{ categoryName, score }] } of animals.detect(image).detections) {
    if (!box || score < MIN_PET || !LABELS[categoryName] || LABELS[categoryName] === "human") continue;
    const size = Math.min(box.width, box.height * 0.8, Math.max(box.width, box.height) * 0.66);
    const head = { x: box.originX + box.width / 2, y: box.originY + size * 0.5, size };
    // The face finder sometimes knows a dog's face too, and then more exactly.
    if (!found.some((other) => same(head, other))) found.push({ ...head, score });
  }
  return found.sort((a, b) => b.size - a.size).slice(0, MAX_FACES).sort((a, b) => a.x - b.x).map(({ x, y, size }) => ({ x, y, size }));
}

/** The small round picture of one head. */
export async function faceOf(photo: Photo, circle: Circle, id: string = crypto.randomUUID()): Promise<Face> {
  const [canvas, pen] = canvasOf(120, 120);
  const scale = 120 / circle.size;
  pen.fillStyle = "#e6d8c4";
  pen.fillRect(0, 0, 120, 120);
  pen.drawImage(await openImage(photo.src), 60 - circle.x * scale, 60 - circle.y * scale, photo.width * scale, photo.height * scale);
  return { id, photo, ...circle, thumb: canvas.toDataURL("image/jpeg", 0.85) };
}
