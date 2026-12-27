import "server-only";
import { Resend } from "resend";
import type { PlacedOrder } from "@/lib/orders";
import { HD_BUCKET, supabaseAdmin } from "@/lib/supabase";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** The HD PNG from private storage, to attach to the email; null if it can't be fetched. */
async function hdAttachment(hdPath: string, petName: string) {
  try {
    const { data, error } = await supabaseAdmin().storage.from(HD_BUCKET).download(hdPath);
    if (error || !data) throw error ?? new Error("empty file");
    const filename = `${petName.replace(/[^a-z0-9]+/gi, "-").toLowerCase().replace(/^-|-$/g, "") || "pet"}-action-figure.png`;
    return { filename, content: Buffer.from(await data.arrayBuffer()), contentType: "image/png" };
  } catch (err) {
    console.error("[email] could not attach HD file; sending links only", err);
    return null;
  }
}

/**
 * Emails the buyer their unlocked figure: the HD PNG as an attachment, plus a permanent link
 * to its page (where it can be downloaded again on any device). Skipped (with a log line) when RESEND_API_KEY or
 * EMAIL_FROM isn't set. Never throws: a failed email must not fail the payment flow.
 */
export async function sendFigureUnlockedEmail({
  to,
  petName,
  figureId,
  hdPath,
  withdrawalNotice = false,
}: {
  to: string;
  petName: string;
  figureId: string;
  hdPath: string;
  /** EU, EEA and UK buyers: confirm in writing that the 14-day cancellation period has ended. */
  withdrawalNotice?: boolean;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.info("[email] RESEND_API_KEY or EMAIL_FROM not set; skipping unlock email");
    return;
  }

  const site = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const pageUrl = `${site}/result/${figureId}`;
  const name = esc(petName);

  const withdrawalLine =
    "Your figure was delivered instantly, so the 14-day cancellation period ended when you unlocked it, as noted before checkout.";

  const html = `<!doctype html>
<html>
  <body style="margin:0;background:#fffaf0;font-family:Arial,Helvetica,sans-serif;color:#141414">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #141414;border-radius:16px">
          <tr><td style="background:#e5262e;border-radius:15px 15px 0 0;padding:20px 24px;color:#ffffff;font-size:22px;font-weight:900">
            ${name} is ready! 🎉
          </td></tr>
          <tr><td style="padding:24px">
            <p style="margin:0 0 16px;font-size:16px;line-height:1.5">
              Thanks for your order! Your digital download of <strong>${name}</strong> as an action figure is attached to this email: no watermark, ready to print, frame or share.
            </p>
            <p style="margin:0 0 16px">
              <a href="${pageUrl}" style="display:inline-block;background:#e5262e;color:#ffffff;text-decoration:none;font-weight:900;padding:14px 22px;border:1px solid #141414;border-radius:12px">
                View your figure
              </a>
            </p>
            <p style="margin:0;font-size:13px;line-height:1.5;color:#555">
              You can download it again from that page any time, on any device.
            </p>${
              withdrawalNotice
                ? `
            <p style="margin:16px 0 0;padding-top:12px;border-top:1px solid #e5e5e5;font-size:12px;line-height:1.5;color:#555">
              ${withdrawalLine}
            </p>`
                : ""
            }
          </td></tr>
        </table>
        <p style="font-size:12px;color:#666;margin:16px 0 0">Unboxd · You're receiving this because you bought a figure.</p>
      </td></tr>
    </table>
  </body>
</html>`;

  const text = `${petName} is ready!

Thanks for your order! Your digital download of ${petName} as an action figure is attached to this email.

View your figure: ${pageUrl}
You can download it again from that page any time, on any device.${withdrawalNotice ? `\n\n${withdrawalLine}` : ""}`;

  const attachment = await hdAttachment(hdPath, petName);

  try {
    const { error } = await new Resend(apiKey).emails.send(
      {
        from,
        to,
        subject: `${petName} is ready! Your action figure download 🎉`,
        html,
        text,
        ...(attachment ? { attachments: [attachment] } : {}),
        ...(process.env.EMAIL_REPLY_TO ? { replyTo: process.env.EMAIL_REPLY_TO } : {}),
      },
      // Stripe can deliver the same event more than once; never send the same email twice.
      { idempotencyKey: `figure-unlocked/${figureId}` },
    );
    if (error) console.error("[email] Resend error", error);
  } catch (err) {
    console.error("[email] failed to send unlock email", err);
  }
}

/** Confirms a cart order: what was bought, which parcel it comes in, and a link to each free download. Never throws. */
export async function sendOrderEmail({ to, orderId, order }: { to: string; orderId: string; order: PlacedOrder }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.info("[email] RESEND_API_KEY or EMAIL_FROM not set; skipping order email");
    return;
  }
  const site = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const designs = [...new Map(order.lines.map((line) => [line.id, line.name])).entries()];
  const several = order.parcels.length > 1;
  const parcels = order.parcels.map(({ names, dates }, i) => `${several ? `Parcel ${i + 1}, ${names.join(" and ").toLowerCase()}` : "Delivery"}: ${dates}`);
  const heading = several ? `Your order comes in ${order.parcels.length} parcels, each sent as soon as it’s ready.` : "We’ll send your order as soon as it’s ready.";

  const row = (left: string, right: string) =>
    `<tr><td style="padding:8px 0;border-top:1px solid #e5e5e5">${left}</td><td style="padding:8px 0;border-top:1px solid #e5e5e5;text-align:right">${right}</td></tr>`;
  const html = `<!doctype html>
<html><body style="margin:0;background:#fffaf0;font-family:Arial,Helvetica,sans-serif;color:#141414">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #141414;border-radius:16px">
<tr><td style="background:#e5262e;border-radius:15px 15px 0 0;padding:20px 24px;color:#ffffff;font-size:22px;font-weight:900">Thank you for your order!</td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.5">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">
${order.lines.map((line) => row(`<strong>${esc(line.name)}</strong><br>${esc(line.product)}`, `× ${line.quantity}`)).join("")}
</table>
<p style="margin:16px 0 4px">${heading}</p>
<p style="margin:0 0 16px">${parcels.map(esc).join("<br>")}</p>
<p style="margin:0 0 8px;font-weight:900">Your free digital downloads</p>
${designs.map(([id, name]) => `<p style="margin:0 0 8px"><a href="${site}/result/${id}" style="color:#e5262e;font-weight:bold">${esc(name)}</a></p>`).join("")}
</td></tr></table>
<p style="font-size:12px;color:#666;margin:16px 0 0">Unboxd · You're receiving this because you placed an order.</p>
</td></tr></table></body></html>`;
  const text = [
    "Thank you for your order!", "",
    ...order.lines.map((line) => `${line.quantity} × ${line.product}, ${line.name}`), "",
    heading, ...parcels, "",
    "Your free digital downloads:", ...designs.map(([id, name]) => `${name}: ${site}/result/${id}`),
  ].join("\n");

  try {
    const { error } = await new Resend(apiKey).emails.send(
      { from, to, subject: "Your Unboxd order", html, text, ...(process.env.EMAIL_REPLY_TO ? { replyTo: process.env.EMAIL_REPLY_TO } : {}) },
      { idempotencyKey: `order/${orderId}` },
    );
    if (error) console.error("[email] Resend error", error);
  } catch (err) {
    console.error("[email] failed to send order email", err);
  }
}
