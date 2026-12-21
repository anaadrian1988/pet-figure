import "server-only";
import { PRICE_AMOUNT } from "@/lib/pricing";

/**
 * Settings for the guard. The newer money-based settings fall back to the older count-based
 * ones (DAILY_GLOBAL_GENERATION_LIMIT, EXTRA_PREVIEWS_PER_SALE), so an existing deployment keeps
 * exactly the same limits without changing any environment variable.
 */
function setting(name: string, fallback: number): number {
  const raw = process.env[name];
  const value = raw === undefined || raw === "" ? fallback : Number(raw);
  if (!Number.isFinite(value) || value < 0) throw new Error(`${name} must be a number of 0 or more (got "${raw}")`);
  return value;
}

/** What one figure preview counted as under the old count-based cap. */
const LEGACY_PREVIEW_CENTS = 1;

/** Free tries per visitor (IP address) per day, shared by every feature. Never shown on the site: it only stops one visitor or bot using up the day's free budget. */
export const FREE_TRIES_PER_DAY = setting("DAILY_GENERATION_LIMIT", 10);

/** Free spend allowed per day before any sale, in cents. */
export const FREE_BUDGET_BASE_CENTS = setting(
  "DAILY_FREE_BUDGET_CENTS",
  setting("DAILY_GLOBAL_GENERATION_LIMIT", 300) * LEGACY_PREVIEW_CENTS,
);

/** Share of today's sales revenue added to the free budget (0.2 = 20%). */
export const FREE_BUDGET_SHARE_OF_SALES = setting(
  "FREE_BUDGET_SHARE_OF_SALES",
  (setting("EXTRA_PREVIEWS_PER_SALE", 100) * LEGACY_PREVIEW_CENTS) / PRICE_AMOUNT,
);

/** Hard limit on ALL spend per day (free previews + paid work), in cents. A safety net against bugs. */
export const HARD_CEILING_CENTS = setting("DAILY_HARD_CEILING_CENTS", 2500);

/** Today's free budget in cents: base + a share of today's revenue. */
export function freeBudgetFor(revenueCents: number): number {
  return Math.floor(FREE_BUDGET_BASE_CENTS + revenueCents * FREE_BUDGET_SHARE_OF_SALES);
}
