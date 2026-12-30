import { applyTone, photoFilter, type Tone } from "./portraitEffects";
import type { PortraitScene } from "./portraits";

/** What the visitor is working on, kept for this tab only: gone on reload, never stored or sent anywhere. */
export type PortraitDraft = { photo: string; themeId?: string; pictures: string[] };

let draft: PortraitDraft | null = null;
export const getDraft = () => draft;
export const keepDraft = (next: PortraitDraft) => {
  draft = next;
};

/**
 * A finished portrait on its way to Mugs & more (/gifts), with the photo it was made from when that is still here.
 * Kept for this tab only, like the draft. Each one has an `id`, which is in the address of the gift page.
 */
export type TakenPortrait = { id: string; themeId: string; src: string; photo: string | null; crop?: Crop };
let taken: TakenPortrait | undefined;

/** The whole picture fits on a gift; its zoom and colours stay as they were edited. */
export const onGift = (crop?: Crop): Crop | undefined => crop && { ...crop, fit: true, border: undefined };

/** Takes a portrait along, and says where to. */
export function takeAlong({ crop, ...portrait }: Omit<TakenPortrait, "id">) {
  taken = { ...portrait, id: crypto.randomUUID(), crop: onGift(crop) };
  return `/gifts/mug?portrait=${taken.id}`;
}
export const takenPortrait = (id: string | null) => (id && taken?.id === id ? taken : undefined);

/** Where the photo is cut: the middle, a little towards the top, where faces are. */
function cover(image: HTMLImageElement, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
  return [(width - w) / 2, (height - h) * 0.35, w, h] as const;
}

async function draw(src: string, width: number, height: number, after?: (pen: CanvasRenderingContext2D) => void) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  const pen = canvas.getContext("2d")!;
  pen.drawImage(image, ...cover(image, width, height));
  after?.(pen);
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** A smaller copy of the visitor's photo. Fails when this browser can't open the file. */
export async function readPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    return await draw(url, Math.round(image.naturalWidth * scale), Math.round(image.naturalHeight * scale));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** A small copy for the cart, which is stored in the browser. */
export const thumbnail = (src: string) => draw(src, 150, 150);

/**
 * PLACEHOLDER for the AI: the visitor's own photo, tinted, with the scene's emoji. It costs nothing and sends nothing.
 * When the prompts are ready, this is the one function to replace, by a request that goes through lib/guard.
 */
export function makePicture(photo: string, scene: PortraitScene, tile: boolean): Promise<string> {
  const [width, height] = tile ? [520, 520] : [690, 920];
  return draw(photo, width, height, (pen) => {
    pen.globalAlpha = 0.3;
    pen.globalCompositeOperation = "color";
    pen.fillStyle = scene.tint;
    pen.fillRect(0, 0, width, height);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "source-over";
    pen.font = `${width * 0.26}px sans-serif`;
    pen.textAlign = "right";
    pen.textBaseline = "bottom";
    pen.fillText(scene.emoji, width * 0.96, height * 0.98);
  });
}

/** x and y are the position within the available travel after zooming, from 0 to 1. */
export const railWidth = (width: number) => width <= 20 ? 0.8 : 1.4;
export const BORDERS = { None: 0, Slim: 0.045, Wide: 0.095 };
export type Crop = Tone & { x: number; y: number; zoom: number; fit?: boolean; border?: keyof typeof BORDERS };
export const centered: Crop = { x: 0.5, y: 0.5, zoom: 1 };

export function cropPicture(image: HTMLImageElement, crop: Crop) {
  const { x, y, zoom } = crop;
  const canvas = document.createElement("canvas");
  const width = canvas.width = image.naturalWidth;
  const height = canvas.height = image.naturalHeight;
  const pen = canvas.getContext("2d")!;
  pen.drawImage(image, width * (1 - zoom) * x, height * (1 - zoom) * y, width * zoom, height * zoom);
  if (photoFilter(crop) !== "none") {
    const picture = pen.getImageData(0, 0, width, height);
    applyTone(picture.data, crop);
    pen.putImageData(picture, 0, 0);
  }
  return canvas.toDataURL("image/jpeg", 0.9);
}

/** One focal point for cover and zoom, even when changing product shapes. */
export function photoStyle(crop: Crop = centered) {
  const { x, y, zoom, fit } = crop;
  const point = `${100 * x}% ${100 * y}%`;
  return { filter: photoFilter(crop), objectFit: fit ? "contain" as const : "cover" as const, objectPosition: point, transformOrigin: point, transform: `scale(${zoom})` };
}
