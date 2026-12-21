import "server-only";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { PRESETS } from "@/lib/presets";

export type PackExamples = Record<string, { box: string; photo?: string } | undefined>;

/** Pick up finished examples at build time. See docs/figure-artwork.md for the image checklist. */
export function getPackExamples(): PackExamples {
  const folder = path.join(process.cwd(), "public/packs");
  const files = new Set(existsSync(folder) ? readdirSync(folder) : []);
  const examples: PackExamples = {};
  for (const { id } of PRESETS) {
    if (!files.has(`${id}.webp`)) continue;
    examples[id] = {
      box: `/packs/${id}.webp`,
      photo: files.has(`${id}-photo.webp`) ? `/packs/${id}-photo.webp` : undefined,
    };
  }
  return examples;
}
