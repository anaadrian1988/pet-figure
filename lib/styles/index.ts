import { petFigure } from "./petFigure";
import type { Style } from "./types";

export type { ImageKind, OptionGroup, PreviewLevel, Recipient, Style, StyleInput, StyleOption } from "./types";

/** Every art style on the site. To add one, create a file next to petFigure.ts and list it here. */
export const STYLES: readonly Style[] = [petFigure];

/** Designs made before styles existed have no style stored; they are all pet figures. */
export const DEFAULT_STYLE_ID = petFigure.id;

export function getStyle(id: string | null | undefined): Style | undefined {
  return STYLES.find((s) => s.id === (id || DEFAULT_STYLE_ID));
}
