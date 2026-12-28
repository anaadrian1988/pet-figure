import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import SiteHeader from "@/components/SiteHeader";
import { figureProducts, GIFT_PRICE_PLACEHOLDER } from "@/lib/pricing";
import { visitorCountry } from "@/lib/region";
import { confirmOrder, type PlacedOrder } from "@/lib/orders";
import { stripe } from "@/lib/stripe";
import Cart from "./Cart";
import OrderPlaced from "./OrderPlaced";

export const metadata: Metadata = {
  title: "Your cart · Unboxd",
  robots: { index: false, follow: false },
};

// Wait for the visitor's country instead of showing an empty page first (see app/result/[id]/page.tsx).
export const instant = false;

export default function CartPage(props: PageProps<"/cart">) {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />
      <CartWithCountry {...props} />
    </main>
  );
}

async function CartWithCountry({ searchParams }: PageProps<"/cart">) {
  // Only on a real visit: a paid order is confirmed here, and the delivery dates count from today.
  await connection();
  const [requestHeaders, { country, checkout, session_id: sessionId }] = await Promise.all([headers(), searchParams]);

  // Back from Stripe: confirm the payment directly, so the page doesn't wait on the webhook.
  if (checkout === "success" && typeof sessionId === "string" && sessionId.startsWith("cs_")) {
    let order: PlacedOrder | null = null;
    try {
      order = await confirmOrder(await stripe().checkout.sessions.retrieve(sessionId));
    } catch (err) {
      console.error("[cart] could not confirm the order", err);
    }
    return <OrderPlaced order={order} sessionId={sessionId} />;
  }

  return (
    <Cart
      products={figureProducts}
      country={visitorCountry(requestHeaders, typeof country === "string" ? country : null)}
      today={new Date().toISOString()}
      noPrice={GIFT_PRICE_PLACEHOLDER}
    />
  );
}
