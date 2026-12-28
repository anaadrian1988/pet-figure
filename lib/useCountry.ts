import { useEffect, useState } from "react";
import { browserStore } from "./browserStore";
import { asCountry, type Country } from "./countries";

const store = browserStore<Country | null>("unboxd:country:v1", null, asCountry);
export const chooseCountry = store.write;

/** The visitor's own choice, or the country they seem to be in (`guess`, from the connection). */
export function useCountry(guess?: string | null): Country | null {
  return store.useValue() ?? asCountry(guess);
}

let asked: Promise<string | null> | undefined;
/** Asked once per visit. A failed request is asked again the next time. */
const askCountry = () => asked ??= fetch("/api/country")
  .then((response) => response.json())
  .then(({ country }: { country: string | null }) => country)
  .catch(() => { asked = undefined; return null; });

/** The same country for places that open later, like the menu. `known` is false until there is an answer. */
export function useCountryOnce(needed: boolean): { country: Country | null; known: boolean } {
  const [guess, setGuess] = useState<string | null>();
  const country = useCountry(guess);
  const ask = needed && !country;
  useEffect(() => {
    if (!ask) return;
    let current = true;
    askCountry().then((answer) => { if (current) setGuess(answer); });
    return () => { current = false; };
  }, [ask]);
  return { country, known: !!country || guess !== undefined };
}
