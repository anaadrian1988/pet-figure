import type { Recipient } from "@/lib/styles";

/** An optional occasion that themes what we suggest (packs, texts, products). */
export type Occasion = {
  /** Stable ID, also the URL segment (e.g. /pets/birthday). Never rename an existing one. */
  id: string;
  label: string;
  emoji: string;
  /** Who this occasion is offered for. */
  recipients: Recipient[];
};

export const OCCASIONS: readonly Occasion[] = [
  { id: "birthday", label: "Birthday", emoji: "🎂", recipients: ["pet"] },
  { id: "christmas", label: "Christmas", emoji: "🎄", recipients: ["pet"] },
  { id: "valentines", label: "Valentine's", emoji: "💘", recipients: ["pet"] },
  { id: "gotcha-day", label: "Gotcha day", emoji: "🏡", recipients: ["pet"] },
  { id: "just-because", label: "Just because", emoji: "🐾", recipients: ["pet"] },
  // Last on purpose: a gentle occasion, kept apart from the happy ones.
  { id: "in-memory", label: "In memory", emoji: "🌈", recipients: ["pet"] },
];

export function occasionsFor(recipient: Recipient): Occasion[] {
  return OCCASIONS.filter((o) => o.recipients.includes(recipient));
}

export function getOccasion(id: string | null | undefined, recipient: Recipient): Occasion | undefined {
  return occasionsFor(recipient).find((o) => o.id === id);
}
