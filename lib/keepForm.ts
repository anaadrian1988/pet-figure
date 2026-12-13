/**
 * "Try a different accessory pack" returns to the action figure form with the photo, name and age still filled
 * in; every other visit starts with an empty form (components/GeneratorForm.tsx). Lives in memory for one click.
 */
let keep = false;

export function keepForm() {
  keep = true;
}

/** True for the visit that follows `keepForm()`. Cleared a moment later, as React runs effects twice in development. */
export function takeKeepForm() {
  if (keep) setTimeout(() => (keep = false), 500);
  return keep;
}
