import { browserStore } from "./browserStore";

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

const asCountry = (code: unknown): Country | null =>
  typeof code === "string" && Object.hasOwn(COUNTRIES, code) ? (code as Country) : null;

const store = browserStore<Country | null>("unboxd:country:v1", null, asCountry);
export const chooseCountry = store.write;

/** The visitor's own choice, or the country they seem to be in (`guess`, from the connection). */
export function useCountry(guess?: string | null): Country | null {
  return store.useValue() ?? asCountry(guess);
}
