export const EFFECTS = ["Original", "B&W", "Sepia", "Warm", "Vivid"] as const;
export type Effect = typeof EFFECTS[number];

export const adjustments = { brightness: "Brightness", contrast: "Contrast", saturation: "Saturation" };
export type Tone = {
  effect?: Effect;
  strength?: number;
  brightness?: number;
  contrast?: number;
  saturation?: number;
};

export const neutral = { effect: "Original", strength: 100, brightness: 0, contrast: 0, saturation: 0 } as const;

export function validTone(tone: Tone) {
  const { effect, strength, brightness, contrast, saturation } = { ...neutral, ...tone };
  return EFFECTS.includes(effect) && Number.isInteger(strength) && strength >= 0 && strength <= 100 &&
    [brightness, contrast, saturation].every((level) => Number.isInteger(level) && Math.abs(level) <= 100);
}

/** Shared by the photo, thumbnails and the canvas copy. Keep the product and paper untouched. */
export function photoFilter(tone: Tone) {
  const { effect, strength, brightness, contrast, saturation } = { ...neutral, ...tone };
  const amount = strength / 100;
  const filters = {
    Original: "",
    "B&W": `grayscale(${amount}) contrast(${1 + amount * 0.1})`,
    Sepia: `sepia(${amount}) contrast(${1 + amount * 0.08})`,
    Warm: `sepia(${amount * 0.38}) saturate(${1 + amount * 0.35}) brightness(${1 + amount * 0.06})`,
    Vivid: `saturate(${1 + amount * 0.65}) contrast(${1 + amount * 0.15})`,
  };
  return [
    filters[effect],
    brightness && `brightness(${1 + brightness / 150})`,
    contrast && `contrast(${1 + contrast / 125})`,
    saturation && `saturate(${1 + saturation / 100})`,
  ].filter(Boolean).join(" ") || "none";
}

const LUMA = [0.2126, 0.7152, 0.0722];
const SEPIA = [[0.393, 0.769, 0.189], [0.349, 0.686, 0.168], [0.272, 0.534, 0.131]];

/**
 * The same effects, worked out on the pixels of a saved copy: Safari shows CSS filters but ignores them on a canvas.
 * Every filter mixes a pixel with its target: grey, sepia, black or mid-grey. Formulas: https://www.w3.org/TR/filter-effects-1/
 */
export function applyTone(pixels: Uint8ClampedArray, tone: Tone) {
  for (const [, name, value] of photoFilter(tone).matchAll(/(\w+)\(([\d.]+)\)/g)) {
    const keep = name === "grayscale" || name === "sepia" ? 1 - Number(value) : Number(value);
    const target = name === "sepia" ? SEPIA : name === "grayscale" || name === "saturate" ? [LUMA, LUMA, LUMA] : null;
    const level = name === "contrast" ? 127.5 : 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
      for (let c = 0; c < 3; c++) {
        const mix = target ? target[c][0] * r + target[c][1] * g + target[c][2] * b : level;
        pixels[i + c] = pixels[i + c] * keep + mix * (1 - keep);
      }
    }
  }
}
