import type { ObjectDetector } from "@mediapipe/tasks-vision";
import type { Subject } from "@/lib/subject";

/**
 * Guesses who is in a photo, in the visitor's browser (MediaPipe object detector, Apache 2.0).
 * Free: no API call, and the photo is not sent anywhere for this. The runtime and model are
 * served from our own site (public/mediapipe) and only load once a photo is picked.
 * Returns null when unsure; the visitor then picks from the chips.
 */

/** Detector labels (COCO) that are a subject we know; other animals count as "other". */
export const LABELS: Record<string, Subject> = {
  person: "human",
  dog: "dog",
  cat: "cat",
  bird: "bird",
  horse: "other",
  sheep: "other",
  cow: "other",
  bear: "other",
  elephant: "other",
  zebra: "other",
  giraffe: "other",
};

/** Below this confidence a detection is ignored. */
const MIN_SCORE = 0.45;

let detector: Promise<ObjectDetector> | null = null;

export function loadDetector(): Promise<ObjectDetector> {
  detector ??= (async () => {
    const { FilesetResolver, ObjectDetector } = await import("@mediapipe/tasks-vision");
    const fileset = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
    return ObjectDetector.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: "/mediapipe/efficientdet_lite0.tflite", delegate: "CPU" },
      runningMode: "IMAGE",
      scoreThreshold: 0.3,
      maxResults: 5,
    });
  })().catch((err) => {
    detector = null; // allow a retry with the next photo
    throw err;
  });
  return detector;
}

export async function detectSubject(src: string): Promise<Subject | null> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const found = (await loadDetector()).detect(img).detections.flatMap((d) => {
    const top = d.categories[0];
    const subject = top && LABELS[top.categoryName];
    if (!subject || top.score < MIN_SCORE) return [];
    const area = (d.boundingBox?.width ?? 0) * (d.boundingBox?.height ?? 0);
    return [{ subject, weight: area * top.score }];
  });
  if (!found.length) return null;
  found.sort((a, b) => b.weight - a.weight);
  const [best, next] = found;
  // Two different kinds of subject (a person with their dog), unless one is tiny: let the visitor choose.
  if (next && next.subject !== best.subject && next.weight > best.weight * 0.25) return null;
  return best.subject;
}
