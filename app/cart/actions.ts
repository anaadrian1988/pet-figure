"use server";

import { redirect } from "next/navigation";
import { asCountry } from "@/lib/countries";
import { createOrderCheckout, readLines } from "@/lib/orders";
import { SHIPPING_IS_EXAMPLE } from "@/lib/pricing";

/** Sends the cart to Stripe's payment page. Returns a message when something has to be fixed first. */
export async function startOrder(_previous: string | null, formData: FormData): Promise<string | null> {
  // Real money is only taken once the makers' delivery times and costs are checked (lib/pricing.ts).
  if (SHIPPING_IS_EXAMPLE && !/^(sk|rk)_test_/.test(process.env.STRIPE_SECRET_KEY ?? "")) {
    return "Orders open soon. Your cart is saved in this browser.";
  }

  // Portraits have no maker yet, so an order with one in it waits (lib/portraitCart.ts).
  if (Number(formData.get("portraits"))) return "Portrait orders open soon. Your cart is saved in this browser.";

  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? ""));
  } catch {}
  const lines = readLines(items);
  if (!lines) return "We couldn’t read your cart. Reload the page and try again.";
  const country = asCountry(formData.get("country"));
  if (!country) return "Choose the country to ship to first.";

  const site = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  let url: string | null;
  try {
    url = await createOrderCheckout(lines, country, site);
  } catch (err) {
    console.error("[cart] could not start checkout", err);
    return "We couldn’t open the payment page. Please try again.";
  }
  if (!url) return "One of these designs has expired. Reload the page to update your cart.";
  redirect(url);
}
