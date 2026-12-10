import { buildPrompt, CATEGORIES, getPreset, PRESETS, type AccessoryPack } from "@/lib/presets";
import type { Style } from "./types";

/** The action figure in a toy box, for pets and people. Its options are the accessory packs in lib/presets.ts. */
export const petFigure: Style<AccessoryPack> = {
  id: "pet-figure",
  label: "Action figure",
  recipients: ["pet", "person"],
  inputs: ["photo", "name", "age"],
  produces: "card",
  // One personal preview per try; fal charges about 0.9 cents per 896x1152 image.
  previewLevel: 1,
  costCents: 1,
  freeTries: 1,
  model: process.env.FAL_MODEL_ID ?? "blackforestlabs/flux-3/klein/edit-image",
  imageSize: { width: 896, height: 1152 },
  options: PRESETS,
  optionGroups: CATEGORIES,
  getOption: getPreset,
  buildPrompt,
};
