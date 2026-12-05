import { buildPrompt, CATEGORIES, getPreset, PRESETS, type AccessoryPack } from "@/lib/presets";
import type { Style } from "./types";

/** The pet action figure in a toy box. Its options are the accessory packs in lib/presets.ts. */
export const petFigure: Style<AccessoryPack> = {
  id: "pet-figure",
  label: "Action figure",
  recipients: ["pet"],
  inputs: ["photo", "name", "age"],
  produces: "card",
  model: process.env.FAL_MODEL_ID ?? "blackforestlabs/flux-3/klein/edit-image",
  imageSize: { width: 896, height: 1152 },
  options: PRESETS,
  optionGroups: CATEGORIES,
  getOption: getPreset,
  buildPrompt,
};
