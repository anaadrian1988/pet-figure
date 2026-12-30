import "server-only";
import { after } from "next/server";
import { checkBudgetAlerts, checkCeilingAlerts } from "@/lib/alerts";
import { FREE_TRIES_PER_DAY, freeBudgetFor, HARD_CEILING_CENTS } from "./config";
import {
  lockPaid,
  recordSpend,
  reserveFree,
  reservePaid,
  undoFree,
  undoPaid,
  undoTries,
  unlockPaid,
} from "./counters";
import { UnsafeContentError } from "./errors";
import { claudeProvider } from "./providers/claude";
import { falProvider } from "./providers/fal";

/**
 * THE ONLY WAY TO SPEND MONEY ON AN API (fal, Claude or any other AI/paid provider).
 *
 * Every call goes through guardedCall, which:
 * - free previews (preview level 1): checks the visitor's free tries (shared by all features),
 *   reserves the cost from today's free budget (base + a share of today's sales);
 * - paid work (preview level 3, after a confirmed payment): runs once per order and feature;
 * - both: respects the hard daily ceiling on all spend, gives everything back if the call fails,
 *   records the spend per feature for the daily summary, and emails the owner at 80% / 100%.
 * Provider SDKs may only be imported inside lib/guard (enforced by ESLint). Templates and
 * mockups made with sharp (preview levels 0 and 2) cost nothing and don't need the guard.
 */

export { clientIp } from "./ip";
export { lockPaid, recordSale, readSpend, underHourlyLimit, type FeatureSpend } from "./counters";
export { UnsafeContentError } from "./errors";
export { FREE_TRIES_PER_DAY, FREE_BUDGET_BASE_CENTS, FREE_BUDGET_SHARE_OF_SALES, HARD_CEILING_CENTS } from "./config";

/** Everything a guarded call may use. Add new providers here (one file each in ./providers). */
export const providers = { fal: falProvider, claude: claudeProvider };
export type Providers = typeof providers;

type Common = {
  /** Style or product id, e.g. "pet-figure"; used in the daily summary. */
  feature: string;
  /** Estimated cost of this call in cents (round up). */
  costCents: number;
};

/** A free preview for a visitor. */
export type FreeCall = Common & { kind: "free"; ip: string; /** Free tries this preview uses (default 1). 0 for something tiny that has a limit of its own. */ tries?: number };

/** Paid work after the server has confirmed the payment. Runs at most once per order and feature. */
export type PaidCall = Common & { kind: "paid"; orderId: string };

export type GuardBlock =
  /** The visitor used their free tries today. */
  | "tries"
  /** Free previews are far ahead of sales today. */
  | "budget"
  /** Today's spend reached the hard ceiling. */
  | "ceiling"
  /** This paid job already ran for this order. */
  | "duplicate"
  /** The provider's safety checker flagged the result. */
  | "unsafe";

export type GuardResult<T> =
  | {
      ok: true;
      value: T;
      /** Gives the visitor their free try back when a later step fails (the money stays counted). */
      refundTry(): Promise<void>;
    }
  | { ok: false; reason: GuardBlock };

export async function guardedCall<T>(call: FreeCall | PaidCall, run: (p: Providers) => Promise<T>): Promise<GuardResult<T>> {
  if (!Number.isFinite(call.costCents) || call.costCents < 0) throw new Error(`Invalid costCents for ${call.feature}`);
  return call.kind === "free" ? freeCall(call, run) : paidCall(call, run);
}

async function freeCall<T>(call: FreeCall, run: (p: Providers) => Promise<T>): Promise<GuardResult<T>> {
  const tries = call.tries ?? 1;
  const r = await reserveFree(call.ip, tries, call.costCents);
  const budget = freeBudgetFor(r.revenueCents);

  const blocked: GuardBlock | null =
    r.triesUsed > FREE_TRIES_PER_DAY ? "tries" : r.totalUsed > HARD_CEILING_CENTS ? "ceiling" : r.freeUsed > budget ? "budget" : null;

  if (blocked) {
    // A blocked request uses nothing up.
    await undoFree(call.ip, tries, call.costCents);
    if (blocked === "budget") {
      console.warn("[guard] free budget reached");
      after(() => checkBudgetAlerts(r.freeUsed - call.costCents, budget, r.salesToday, true));
    }
    if (blocked === "ceiling") {
      console.warn("[guard] hard ceiling reached");
      after(() => checkCeilingAlerts(r.totalUsed - call.costCents, true));
    }
    return { ok: false, reason: blocked };
  }

  after(() => checkBudgetAlerts(r.freeUsed, budget, r.salesToday, false));
  after(() => checkCeilingAlerts(r.totalUsed, false));

  try {
    const value = await run(providers);
    await recordSpend(call.feature, "free", call.costCents);
    return { ok: true, value, refundTry: () => undoTries(call.ip, tries).catch(() => {}) };
  } catch (err) {
    if (err instanceof UnsafeContentError) {
      // The call happened (and was paid for), but the visitor keeps their try.
      await recordSpend(call.feature, "free", call.costCents);
      await undoTries(call.ip, tries).catch(() => {});
      return { ok: false, reason: "unsafe" };
    }
    await undoFree(call.ip, tries, call.costCents).catch(() => {});
    throw err;
  }
}

async function paidCall<T>(call: PaidCall, run: (p: Providers) => Promise<T>): Promise<GuardResult<T>> {
  if (!call.orderId) throw new Error(`Paid call for ${call.feature} needs an orderId`);
  if (!(await lockPaid(call.feature, call.orderId))) return { ok: false, reason: "duplicate" };

  const totalUsed = await reservePaid(call.costCents);
  if (totalUsed > HARD_CEILING_CENTS) {
    await undoPaid(call.costCents);
    await unlockPaid(call.feature, call.orderId);
    console.warn("[guard] hard ceiling reached (paid work held back)");
    after(() => checkCeilingAlerts(totalUsed - call.costCents, true));
    return { ok: false, reason: "ceiling" };
  }
  after(() => checkCeilingAlerts(totalUsed, false));

  try {
    const value = await run(providers);
    await recordSpend(call.feature, "paid", call.costCents);
    return { ok: true, value, refundTry: async () => {} };
  } catch (err) {
    // Let a retry (webhook redelivery, revisit) run the job again.
    await undoPaid(call.costCents).catch(() => {});
    await unlockPaid(call.feature, call.orderId).catch(() => {});
    if (err instanceof UnsafeContentError) return { ok: false, reason: "unsafe" };
    throw err;
  }
}
