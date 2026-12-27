import { browserStore } from "./browserStore";
import { asCountry, type Country } from "./countries";

const store = browserStore<Country | null>("unboxd:country:v1", null, asCountry);
export const chooseCountry = store.write;

/** The visitor's own choice, or the country they seem to be in (`guess`, from the connection). */
export function useCountry(guess?: string | null): Country | null {
  return store.useValue() ?? asCountry(guess);
}
