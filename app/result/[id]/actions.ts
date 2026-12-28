"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { getGeneration } from "@/lib/supabase";
import { stripe } from "@/lib/stripe";
import { getProduct } from "@/lib/products";
import { showWithdrawalNotice } from "@/lib/region";
import { figureName } from "@/lib/presets";
import { asCountry } from "@/lib/countries";
import { currencyOf } from "@/lib/money";

/** Creates a Stripe Checkout Session tied to this generation and redirects to it. */
export async function startCheckout(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const gen = await getGeneration(id);
  if (!gen) throw new Error("Figure not found");
  if (gen.is_paid) redirect(`/result/${id}`);
  const product = getProduct();
  if (!product) throw new Error("Product not found");

  // Same rule as the notice under the Unlock button, so the people who saw it also get the
  // written confirmation in their unlock email.
  const euNotice = showWithdrawalNotice(await headers());

  // The country the page showed the price for.
  const country = asCountry(formData.get("country"));
  const currency = currencyOf(country);
  const site = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

  const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = {
    quantity: 1,
    price_data: {
      currency,
      unit_amount: product.price[currency],
      product_data: {
        ...product.checkout(figureName(gen.pet_name, gen.preset)),
        images: [gen.preview_url],
      },
    },
  };

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: [lineItem],
    client_reference_id: id,
    metadata: { generation_id: id, eu_notice: euNotice ? "1" : "0" },
    payment_intent_data: { metadata: { generation_id: id } },
    success_url: `${site}/result/${id}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/result/${id}`,
    allow_promotion_codes: true,
    // The same currency as on the page. Only where we have no price of our own does Stripe offer to convert it.
    adaptive_pricing: { enabled: !country },
  });

  if (!session.url) throw new Error("Could not start checkout");
  redirect(session.url);
}
