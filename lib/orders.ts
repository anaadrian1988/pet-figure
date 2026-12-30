import "server-only";
import type Stripe from "stripe";
import { sendAdminEmail } from "@/lib/alerts";
import { COUNTRIES, zoneOf, type Country } from "@/lib/countries";
import { sendOrderEmail } from "@/lib/email";
import { lockPaid, recordSale } from "@/lib/guard";
import { currencyOf, deliveryDates, MAX_QUANTITY, parcelsFor, priceFor, type Currency } from "@/lib/money";
import { figureName } from "@/lib/presets";
import { deliveryFee } from "@/lib/prices";
import { figureProducts } from "@/lib/pricing";
import { isPrintFormat, type PrintFormat } from "@/lib/shop";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin, type Generation } from "@/lib/supabase";

/** Orders from the cart: several designs, printed and shipped. A digital download is bought in app/result/[id]/actions.ts. */
export type OrderLine = { id: string; format: PrintFormat; quantity: number };

/** One Stripe metadata entry per line, and Stripe allows 50. */
const MAX_LINES = 40;
const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The browser's cart, checked. Only ids and quantities are used: names and prices always come from the server. */
export function readLines(input: unknown): OrderLine[] | null {
  if (!Array.isArray(input) || !input.length || input.length > MAX_LINES) return null;
  const seen = new Set<string>();
  const lines: OrderLine[] = [];
  for (const line of input) {
    const { id, format, quantity } = (line ?? {}) as Partial<OrderLine>;
    if (typeof id !== "string" || !ID_RE.test(id) || !isPrintFormat(format)) return null;
    if (!Number.isInteger(quantity) || quantity! < 1 || quantity! > MAX_QUANTITY || seen.has(id + format)) return null;
    seen.add(id + format);
    lines.push({ id, format, quantity: quantity! });
  }
  return lines;
}

type Design = Pick<Generation, "id" | "pet_name" | "preset" | "preview_url">;

async function getDesigns(lines: readonly OrderLine[]) {
  const { data, error } = await supabaseAdmin()
    .from("generations").select("id, pet_name, preset, preview_url").in("id", [...new Set(lines.map((line) => line.id))]);
  if (error) throw error;
  return new Map((data as Design[]).map((design) => [design.id, design]));
}

/** What an order costs, with the discount for several of one product and the delivery to the chosen country. */
function priceOrder(lines: readonly OrderLine[], country: Country, currency: Currency) {
  const formats = [...new Set(lines.map((line) => line.format))].map((format) => {
    const quantity = lines.reduce((sum, line) => sum + (line.format === format ? line.quantity : 0), 0);
    return { format, product: figureProducts[format], quantity, ...priceFor(figureProducts[format], quantity, currency) };
  });
  const items = formats.reduce((sum, { total }) => sum + total, 0);
  return {
    each: Object.fromEntries(formats.map(({ format, each }) => [format, each])) as Record<PrintFormat, number>,
    items,
    delivery: deliveryFee(items, currency),
    parcels: parcelsFor(formats, zoneOf(country)),
  };
}

/** The Stripe page for a cart, or null when one of its designs no longer exists. */
export async function createOrderCheckout(lines: OrderLine[], country: Country, site: string): Promise<string | null> {
  const designs = await getDesigns(lines);
  if (lines.some((line) => !designs.has(line.id))) return null;
  const currency = currencyOf(country);
  const { each, delivery, parcels } = priceOrder(lines, country, currency);
  const days = parcels.map((parcel) => parcel.days);

  const metadata: Record<string, string> = { cart: String(lines.length), country, items_cents: String(priceOrder(lines, country, "usd").items) };
  lines.forEach((line, i) => { metadata[`line_${i}`] = `${line.id} ${line.format} ${line.quantity}`; });

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: lines.map((line) => {
      const design = designs.get(line.id)!;
      return {
        quantity: line.quantity,
        price_data: {
          currency,
          unit_amount: each[line.format],
          product_data: {
            name: `${figureName(design.pet_name, design.preset)} · ${figureProducts[line.format].name}`,
            description: figureProducts[line.format].detail,
            images: [design.preview_url],
          },
        },
      };
    }),
    // Only the country chosen in the cart, because its currency and delivery days were used.
    shipping_address_collection: { allowed_countries: [country] },
    shipping_options: [{
      shipping_rate_data: {
        type: "fixed_amount",
        display_name: parcels.length > 1 ? `Shipping, ${parcels.length} parcels` : "Shipping",
        fixed_amount: { amount: delivery, currency },
        delivery_estimate: {
          minimum: { unit: "day", value: Math.min(...days.map(([first]) => first)) },
          maximum: { unit: "day", value: Math.max(...days.map(([, last]) => last)) },
        },
      },
    }],
    metadata,
    success_url: `${site}/cart?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/cart`,
    allow_promotion_codes: true,
    // The same currency and total as in the cart. Otherwise Stripe converts to the currency of where the buyer is.
    adaptive_pricing: { enabled: false },
  });
  if (!session.url) throw new Error("Could not start checkout");
  return session.url;
}

export type PlacedOrder = {
  lines: { id: string; name: string; product: string; quantity: number; previewUrl: string }[];
  parcels: { names: string[]; dates: string }[];
  email: string | null;
};

/**
 * Confirms a paid cart: unlocks the included downloads, counts the sale and sends the emails. Safe to call more than once,
 * because the webhook and the thank-you page both do: the sale and the emails happen only the first time.
 * The order to the print companies will be sent from here too, once their accounts exist.
 */
export async function confirmOrder(session: Stripe.Checkout.Session): Promise<PlacedOrder | null> {
  const { metadata } = session;
  if (!metadata?.cart || session.payment_status !== "paid") return null;
  const lines = Array.from({ length: Number(metadata.cart) }, (_, i): OrderLine => {
    const [id, format, quantity] = (metadata[`line_${i}`] ?? "").split(" ");
    return { id, format: format as PrintFormat, quantity: Number(quantity) };
  });
  const country = metadata.country as Country;

  const { error } = await supabaseAdmin()
    .from("generations")
    .update({ is_paid: true, paid_at: new Date().toISOString(), order_id: session.id })
    .in("id", [...new Set(lines.map((line) => line.id))])
    .eq("is_paid", false);
  if (error) throw error;

  const designs = await getDesigns(lines);
  const paidOn = new Date(session.created * 1000);
  const order: PlacedOrder = {
    lines: lines.map((line) => {
      const design = designs.get(line.id);
      return {
        id: line.id,
        name: design ? figureName(design.pet_name, design.preset) : "Action figure",
        product: figureProducts[line.format].name,
        quantity: line.quantity,
        previewUrl: design?.preview_url ?? "",
      };
    }),
    parcels: priceOrder(lines, country, currencyOf(country)).parcels.map(({ names, days }) => ({ names, dates: deliveryDates(paidOn, days) })),
    email: session.customer_details?.email ?? null,
  };

  if (await lockPaid("cart-order", session.id)) {
    // In US cents without shipping, whatever currency was paid, because the free budget is counted in dollars.
    await recordSale(Number(metadata.items_cents));
    if (order.email) await sendOrderEmail({ to: order.email, orderId: session.id, order });
    const summary = order.lines.map((line) => `${line.quantity} × ${line.product}, ${line.name}: ${line.id}`);
    // Names and the address stay in Stripe.
    const intro = `Paid, going to ${COUNTRIES[country]}. It is not sent to a print company automatically yet. The address is in Stripe, order ${session.id}.`;
    await sendAdminEmail("New order to print", `<p>${intro}</p><ul>${summary.map((line) => `<li>${line.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</li>`).join("")}</ul>`, [intro, ...summary].join("\n"));
  }
  return order;
}
