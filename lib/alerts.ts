import "server-only";
import { Redis } from "@upstash/redis";
import { Resend } from "resend";
import { FREE_BUDGET_BASE_CENTS, FREE_BUDGET_SHARE_OF_SALES, HARD_CEILING_CENTS } from "@/lib/guard";
import { getDayStats, type DayStats } from "@/lib/stats";

/** Cents as dollars, e.g. 250 → "$2.50". */
export function usd(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

const BUDGET_RULE = `Free budget: ${usd(FREE_BUDGET_BASE_CENTS)} a day + ${Math.round(FREE_BUDGET_SHARE_OF_SALES * 100)}% of that day's sales, so it rises on its own while people buy. Hard ceiling on all spend: ${usd(HARD_CEILING_CENTS)} a day.`;
const BUDGET_HOW_TO = "To change them, set DAILY_FREE_BUDGET_CENTS, FREE_BUDGET_SHARE_OF_SALES or DAILY_HARD_CEILING_CENTS in Vercel and redeploy.";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Emails the site owner (ALERT_EMAIL). Logs instead when it isn't configured. Never throws. */
export async function sendAdminEmail(subject: string, html: string, text: string): Promise<boolean> {
  const to = process.env.ALERT_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!to || !apiKey || !from) {
    console.info(`[alerts] not sent (ALERT_EMAIL, RESEND_API_KEY or EMAIL_FROM missing): ${subject}`);
    return false;
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({ from, to, subject, html, text });
    if (error) {
      console.error("[alerts] Resend error", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[alerts] failed to send", err);
    return false;
  }
}

/** Builds the stats email body shared by cap alerts and the daily summary. */
export function statsEmail(stats: DayStats, heading: string, intro: string): { html: string; text: string } {
  const rows = stats.sources
    .map(
      (s) =>
        `<tr><td style="padding:6px 8px;border-top:1px solid #eee;font-family:monospace">${esc(s.label)}</td>` +
        `<td style="padding:6px 8px;border-top:1px solid #eee;text-align:right">${s.previews}</td>` +
        `<td style="padding:6px 8px;border-top:1px solid #eee;text-align:right">${s.paid}</td></tr>`,
    )
    .join("");
  const spendRows = stats.spend
    .map(
      (r) =>
        `<tr><td style="padding:6px 8px;border-top:1px solid #eee;font-family:monospace">${esc(r.feature)}</td>` +
        `<td style="padding:6px 8px;border-top:1px solid #eee">${r.kind}</td>` +
        `<td style="padding:6px 8px;border-top:1px solid #eee;text-align:right">${r.calls}</td>` +
        `<td style="padding:6px 8px;border-top:1px solid #eee;text-align:right">${usd(r.cents)}</td></tr>`,
    )
    .join("");
  const cell = (label: string, value: string) =>
    `<td style="padding:12px;border:1px solid #141414;border-radius:10px;text-align:center;width:25%">` +
    `<div style="font-size:22px;font-weight:900">${esc(value)}</div><div style="font-size:12px;color:#555">${label}</div></td>`;

  const html = `<!doctype html><html><body style="margin:0;background:#fffaf0;font-family:Arial,Helvetica,sans-serif;color:#141414">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #141414;border-radius:16px">
<tr><td style="background:#e5262e;border-radius:15px 15px 0 0;padding:16px 20px;color:#fff;font-size:20px;font-weight:900">${esc(heading)}</td></tr>
<tr><td style="padding:20px">
<p style="margin:0 0 16px;font-size:15px;line-height:1.5">${esc(intro)}</p>
<table role="presentation" width="100%" cellspacing="6" cellpadding="0"><tr>
${cell("previews", String(stats.previews))}${cell("sales", String(stats.sales))}${cell("conversion", stats.conversion)}${cell("revenue", stats.revenue)}
</tr></table>
<p style="margin:20px 0 6px;font-weight:900">Busiest visitors (${esc(stats.day)}, UTC)</p>
${
  stats.sources.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
<tr style="color:#555;font-size:12px"><td style="padding:6px 8px">Address</td><td style="padding:6px 8px;text-align:right">Previews</td><td style="padding:6px 8px;text-align:right">Paid</td></tr>${rows}</table>`
    : `<p style="margin:0;color:#555">No previews.</p>`
}
<p style="margin:20px 0 6px;font-weight:900">Estimated API spend (${esc(stats.day)}, UTC)</p>
${
  stats.spend.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
<tr style="color:#555;font-size:12px"><td style="padding:6px 8px">Feature</td><td style="padding:6px 8px">Type</td><td style="padding:6px 8px;text-align:right">Calls</td><td style="padding:6px 8px;text-align:right">Cost</td></tr>${spendRows}</table>`
    : `<p style="margin:0;color:#555">No API spend.</p>`
}
<p style="margin:20px 0 0;font-size:12px;color:#555;line-height:1.5">
Many previews from a few addresses with no sales can mean someone is abusing the free tries.
${esc(BUDGET_RULE)}
${esc(BUDGET_HOW_TO)}
</p>
</td></tr></table>
<p style="font-size:12px;color:#666;margin:16px 0 0">Unboxd · Owner email: daily summary and spending alerts.</p>
</td></tr></table></body></html>`;

  const text = [
    heading,
    "",
    intro,
    "",
    `Previews: ${stats.previews}   Sales: ${stats.sales}   Conversion: ${stats.conversion}   Revenue: ${stats.revenue}`,
    "",
    `Busiest visitors (${stats.day}, UTC):`,
    ...(stats.sources.length ? stats.sources.map((s) => `  ${s.label}: ${s.previews} previews, ${s.paid} paid`) : ["  No previews."]),
    "",
    `Estimated API spend (${stats.day}, UTC):`,
    ...(stats.spend.length ? stats.spend.map((r) => `  ${r.feature} (${r.kind}): ${r.calls} calls, ${usd(r.cents)}`) : ["  No API spend."]),
    "",
    BUDGET_RULE,
    BUDGET_HOW_TO,
  ].join("\n");

  return { html, text };
}

/** Sends an alert at most once per level per day. Returns false if it was already sent. */
async function firstAlertToday(name: string, level: number): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  const redis = Redis.fromEnv();
  // After a "reached" alert, a sale can bring usage back under 80%; don't send a stale warning.
  if (level === 80 && (await redis.exists(`alert:${name}100:${day}`))) return false;
  return (await redis.set(`alert:${name}${level}:${day}`, "1", { nx: true, ex: 60 * 60 * 26 })) === "OK";
}

function alertLevel(used: number, limit: number, reached: boolean): 0 | 80 | 100 {
  return reached || used >= limit ? 100 : used >= Math.ceil(limit * 0.8) ? 80 : 0;
}

/**
 * Emails the owner when today's free-preview spend reaches 80% and 100% of today's free budget.
 * The budget grows with sales, so reaching it means previews are far ahead of sales (likely abuse).
 * Each level is sent at most once per day. Call after the response (via `after`).
 */
export async function checkBudgetAlerts(freeUsedCents: number, budgetCents: number, salesToday: number, reached: boolean): Promise<void> {
  try {
    const level = alertLevel(freeUsedCents, budgetCents, reached);
    if (!level || !(await firstAlertToday("cap", level))) return;

    const stats = await getDayStats(new Date().toISOString().slice(0, 10));
    const heading = level === 100 ? "Preview cap reached: check for abuse" : "Free previews are running ahead of sales";
    const share = `${Math.round(FREE_BUDGET_SHARE_OF_SALES * 100)}%`;
    const intro =
      level === 100
        ? `PetFigure spent today's free budget (${usd(budgetCents)}) on previews with only ${salesToday} sale(s), so new free previews are paused until midnight UTC (02:00 in Romania). Each new sale adds ${share} of its price to the budget. Check the busiest visitors below for someone abusing the free tries.`
        : `PetFigure has spent ${usd(freeUsedCents)} of today's ${usd(budgetCents)} free budget on previews, against ${salesToday} sale(s). Free previews pause at ${usd(budgetCents)} unless more sales come in (each sale adds ${share} of its price).`;
    const { html, text } = statsEmail(stats, heading, intro);
    await sendAdminEmail(`PetFigure: ${heading}`, html, text);
  } catch (err) {
    console.error("[alerts] budget alert failed", err);
  }
}

/**
 * Emails the owner when today's total API spend (free previews + paid work) reaches 80% and 100%
 * of the hard ceiling. Reaching it usually means a bug or a retry loop, not normal traffic.
 */
export async function checkCeilingAlerts(totalUsedCents: number, reached: boolean): Promise<void> {
  try {
    const level = alertLevel(totalUsedCents, HARD_CEILING_CENTS, reached);
    if (!level || !(await firstAlertToday("ceiling", level))) return;

    const stats = await getDayStats(new Date().toISOString().slice(0, 10));
    const heading = level === 100 ? "Hard spending ceiling reached: all API calls paused" : "API spend is close to the hard ceiling";
    const intro =
      level === 100
        ? `PetFigure has spent ${usd(HARD_CEILING_CENTS)} on API calls today (free previews and paid work), so ALL new API calls are paused until midnight UTC (02:00 in Romania), including work for paying customers. This usually means a bug or a retry loop: check the spend table below.`
        : `PetFigure has spent ${usd(totalUsedCents)} on API calls today, 80% of the ${usd(HARD_CEILING_CENTS)} hard ceiling. At the ceiling, all API calls pause until midnight UTC.`;
    const { html, text } = statsEmail(stats, heading, intro);
    await sendAdminEmail(`PetFigure: ${heading}`, html, text);
  } catch (err) {
    console.error("[alerts] ceiling alert failed", err);
  }
}
