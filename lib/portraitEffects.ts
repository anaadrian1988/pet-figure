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
