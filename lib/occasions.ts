import type { Recipient } from "@/lib/styles";

/** An optional occasion that themes what we suggest (packs, texts, products). */
export type Occasion = {
  /** Stable ID, also the URL segment (e.g. /pets/birthday). Never rename an existing one. */
  id: string;
  label: string;
  emoji: string;
  /** Who this occasion is offered for. */
  recipients: Recipient[];
  /** Label of the first pack tab when this occasion is chosen, e.g. "For birthdays". */
  tabLabel?: string;
  /** Packs shown first (lib/presets.ts ids), in order. None: the form works as without an occasion. */
  packIds?: string[];
  /** Card text: the line above the name, and the age badge ("turns": "TURNS 5"; "hidden": no badge). */
  card?: { kicker?: string; age?: "turns" | "hidden" };
};

export const OCCASIONS: readonly Occasion[] = [
  {
    id: "birthday",
    label: "Birthday",
    emoji: "🎂",
    recipients: ["pet"],
    tabLabel: "For birthdays",
    packIds: ["birthday", "cake-boss", "balloon-ride", "dj"],
    card: { kicker: "BIRTHDAY EDITION", age: "turns" },
  },
  {
    id: "christmas",
    label: "Christmas",
    emoji: "🎄",
    recipients: ["pet"],
    tabLabel: "For Christmas",
    packIds: ["santa", "santas-helper", "reindeer", "let-it-snow"],
    card: { kicker: "HOLIDAY EDITION" },
  },
  {
    id: "valentines",
    label: "Valentine's",
    emoji: "💘",
    recipients: ["pet"],
    tabLabel: "For Valentine's",
    packIds: ["valentine", "cupid", "sealed-with-a-lick"],
    card: { kicker: "LOVE EDITION" },
  },
  {
    id: "gotcha-day",
    label: "Gotcha day",
    emoji: "🏡",
    recipients: ["pet"],
    tabLabel: "For gotcha day",
    packIds: ["welcome-home", "birthday", "superhero"],
    card: { kicker: "GOTCHA DAY EDITION" },
  },
  { id: "just-because", label: "Just because", emoji: "🐾", recipients: ["pet"] },
  // Last on purpose: a gentle occasion, kept apart from the happy ones.
  {
    id: "in-memory",
    label: "In memory",
    emoji: "🌈",
    recipients: ["pet"],
    tabLabel: "In memory",
    packIds: ["forever-loved", "rainbow-bridge", "always-with-us"],
    card: { kicker: "FOREVER IN OUR HEARTS", age: "hidden" },
  },
];

export function occasionsFor(recipient: Recipient): Occasion[] {
  return OCCASIONS.filter((o) => o.recipients.includes(recipient));
}

export function getOccasion(id: string | null | undefined, recipient: Recipient): Occasion | undefined {
  return occasionsFor(recipient).find((o) => o.id === id);
}
