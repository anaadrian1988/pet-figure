import type { Subject } from "@/lib/subject";

/**
 * The last photo picked on a pack page, kept in memory for this tab so another pack can be made from
 * it without uploading again ("Try another pack", or coming back from the result page). Gone on reload;
 * never stored or sent anywhere until the visitor makes a figure with it.
 */
export type KeptPhoto = { file: File; src: string; subject: Subject };

let kept: KeptPhoto | null = null;

export function getKeptPhoto(): KeptPhoto | null {
  return kept;
}

export function keepPhoto(next: KeptPhoto) {
  if (kept && kept.src !== next.src) URL.revokeObjectURL(kept.src);
  kept = next;
}

export function forgetKeptPhoto() {
  if (kept) URL.revokeObjectURL(kept.src);
  kept = null;
}
