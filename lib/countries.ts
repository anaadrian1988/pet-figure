/** Where printed products are delivered: Europe and the United States (section 4 of docs/unboxd-plan.md). */
export const COUNTRIES = {
  AT: "Austria", BE: "Belgium", BG: "Bulgaria", HR: "Croatia", CY: "Cyprus", CZ: "Czechia", DK: "Denmark",
  EE: "Estonia", FI: "Finland", FR: "France", DE: "Germany", GR: "Greece", HU: "Hungary", IS: "Iceland",
  IE: "Ireland", IT: "Italy", LV: "Latvia", LI: "Liechtenstein", LT: "Lithuania", LU: "Luxembourg", MT: "Malta",
  NL: "Netherlands", NO: "Norway", PL: "Poland", PT: "Portugal", RO: "Romania", SK: "Slovakia", SI: "Slovenia",
  ES: "Spain", SE: "Sweden", GB: "United Kingdom", US: "United States",
} as const;
export type Country = keyof typeof COUNTRIES;
export const COUNTRY_CODES = Object.keys(COUNTRIES) as Country[];

/** Shipping prices are set per zone, not per country. */
export type Zone = "Europe" | "UK" | "US";
export const zoneOf = (country: Country): Zone => (country === "US" ? "US" : country === "GB" ? "UK" : "Europe");

export const asCountry = (code: unknown): Country | null =>
  typeof code === "string" && Object.hasOwn(COUNTRIES, code) ? (code as Country) : null;
