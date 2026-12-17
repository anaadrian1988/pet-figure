import "server-only";
import { Redis } from "@upstash/redis";

/** Daily counters in Upstash Redis. Days are UTC. */

const DAY_TTL = 60 * 60 * 26;
/** Spend per feature is kept longer, so the next morning's summary can still read it. */
const STATS_TTL = 60 * 60 * 24 * 3;
/** A paid job's "already done" mark is kept long enough to cover webhook retries and revisits. */
const PAID_LOCK_TTL = 60 * 60 * 24 * 30;

let redis: Redis | null = null;
export function client(): Redis {
  // Reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.
  redis ??= Redis.fromEnv();
  return redis;
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export const keys = {
  /** Free tries used by one visitor. Same name as before the guard, so the daily summary can label visitors. */
  tries: (ip: string, day = today()) => `ratelimit:generate:${day}:${ip}`,
  /** Cents spent on free previews today. */
  freeSpend: (day = today()) => `guard:free:${day}`,
  /** Cents spent on everything today (free + paid). */
  totalSpend: (day = today()) => `guard:total:${day}`,
  /** Today's sales count and revenue in cents. */
  sales: (day = today()) => `stats:sales:${day}`,
  revenue: (day = today()) => `stats:revenue:${day}`,
  /** Calls and cents per feature: fields "<feature>|<free|paid>|calls" and "...|cents". */
  features: (day = today()) => `guard:features:${day}`,
  paidLock: (feature: string, orderId: string) => `guard:paid:${feature}:${orderId}`,
};

export type FreeReservation = { triesUsed: number; freeUsed: number; totalUsed: number; revenueCents: number; salesToday: number };

/** Counts the tries and the cost up front; the caller checks the limits and undoes it if over. */
export async function reserveFree(ip: string, tries: number, costCents: number): Promise<FreeReservation> {
  const day = today();
  const [triesUsed, , freeUsed, , totalUsed, , revenue, sales] = await client()
    .multi()
    .incrby(keys.tries(ip, day), tries)
    .expire(keys.tries(ip, day), DAY_TTL)
    .incrby(keys.freeSpend(day), costCents)
    .expire(keys.freeSpend(day), DAY_TTL)
    .incrby(keys.totalSpend(day), costCents)
    .expire(keys.totalSpend(day), DAY_TTL)
    .get<number>(keys.revenue(day))
    .get<number>(keys.sales(day))
    .exec<[number, number, number, number, number, number, number | null, number | null]>();
  return { triesUsed, freeUsed, totalUsed, revenueCents: Number(revenue ?? 0), salesToday: Number(sales ?? 0) };
}

/** Gives back a free reservation (tries and money). */
export async function undoFree(ip: string, tries: number, costCents: number): Promise<void> {
  const day = today();
  await client()
    .multi()
    .decrby(keys.tries(ip, day), tries)
    .decrby(keys.freeSpend(day), costCents)
    .decrby(keys.totalSpend(day), costCents)
    .exec();
}

/** Gives back only the visitor's tries (the money was really spent). */
export async function undoTries(ip: string, tries: number): Promise<void> {
  await client().decrby(keys.tries(ip), tries);
}

/** Marks a paid job as started; false if it already ran (or is running) for this order. */
export async function lockPaid(feature: string, orderId: string): Promise<boolean> {
  return (await client().set(keys.paidLock(feature, orderId), "1", { nx: true, ex: PAID_LOCK_TTL })) === "OK";
}

export async function unlockPaid(feature: string, orderId: string): Promise<void> {
  await client().del(keys.paidLock(feature, orderId));
}

export async function reservePaid(costCents: number): Promise<number> {
  const day = today();
  const [totalUsed] = await client()
    .multi()
    .incrby(keys.totalSpend(day), costCents)
    .expire(keys.totalSpend(day), DAY_TTL)
    .exec<[number, number]>();
  return totalUsed;
}

export async function undoPaid(costCents: number): Promise<void> {
  await client().decrby(keys.totalSpend(), costCents);
}

/** Records a call that really happened, for the daily summary. Never throws. */
export async function recordSpend(feature: string, kind: "free" | "paid", costCents: number): Promise<void> {
  try {
    const k = keys.features();
    await client()
      .multi()
      .hincrby(k, `${feature}|${kind}|calls`, 1)
      .hincrby(k, `${feature}|${kind}|cents`, costCents)
      .expire(k, STATS_TTL)
      .exec();
  } catch (err) {
    console.error("[guard] could not record spend", err);
  }
}

/** Counts a sale and its revenue, which raises today's free budget. Never throws. */
export async function recordSale(amountCents: number): Promise<void> {
  try {
    const day = today();
    await client()
      .multi()
      .incr(keys.sales(day))
      .expire(keys.sales(day), DAY_TTL)
      .incrby(keys.revenue(day), amountCents)
      .expire(keys.revenue(day), DAY_TTL)
      .exec();
  } catch (err) {
    console.error("[guard] could not record sale", err);
  }
}

export type FeatureSpend = { feature: string; kind: "free" | "paid"; calls: number; cents: number };

/** Spend per feature for one day, most expensive first. */
export async function readSpend(day: string): Promise<FeatureSpend[]> {
  const raw = (await client().hgetall<Record<string, number>>(keys.features(day))) ?? {};
  const rows = new Map<string, FeatureSpend>();
  for (const [field, value] of Object.entries(raw)) {
    const [feature, kind, metric] = field.split("|");
    if (kind !== "free" && kind !== "paid") continue;
    const row = rows.get(`${feature}|${kind}`) ?? { feature, kind, calls: 0, cents: 0 };
    if (metric === "calls") row.calls = Number(value);
    if (metric === "cents") row.cents = Number(value);
    rows.set(`${feature}|${kind}`, row);
  }
  return [...rows.values()].sort((a, b) => b.cents - a.cents);
}

/**
 * A plain hourly counter for free actions that cost no API money (redrawing a figure's box with a new name).
 * True while this visitor is under the limit. Never blocks if Redis is unavailable.
 */
export async function underHourlyLimit(action: string, ip: string, limit: number): Promise<boolean> {
  try {
    const key = `hourly:${action}:${new Date().toISOString().slice(0, 13)}:${ip}`;
    const [n] = await client().multi().incr(key).expire(key, 60 * 65).exec<[number, number]>();
    return n <= limit;
  } catch (err) {
    console.error(`[guard] ${action} counter unavailable`, err);
    return true;
  }
}
