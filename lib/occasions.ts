/** An occasion an accessory pack can be for (AccessoryPack.occasion). It sets texts on the product. */
export type Occasion = {
  /** Stable ID, stored on packs. Never rename an existing one. */
  id: string;
  label: string;
  /** Card text: the line above the name, and the age badge ("turns": "TURNS 5"; "hidden": no badge). */
  card: { kicker?: string; age?: "turns" | "hidden" };
};

export const OCCASIONS: readonly Occasion[] = [
  { id: "birthday", label: "Birthday", card: { kicker: "BIRTHDAY EDITION", age: "turns" } },
  { id: "christmas", label: "Christmas", card: { kicker: "HOLIDAY EDITION" } },
  { id: "valentines", label: "Valentine's", card: { kicker: "LOVE EDITION" } },
  { id: "adoption-day", label: "Adoption day", card: { kicker: "ADOPTION DAY EDITION" } },
  { id: "in-memory", label: "In memory", card: { kicker: "FOREVER IN OUR HEARTS", age: "hidden" } },
];

export function getOccasion(id: string | null | undefined): Occasion | undefined {
  return OCCASIONS.find((o) => o.id === id);
}
