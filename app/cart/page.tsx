import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import ClosePage from "@/components/ClosePage";
import { pageTitle } from "@/components/pageTitle";
import SiteHeader from "@/components/SiteHeader";
import { figureProducts } from "@/lib/pricing";
import { visitorCountry } from "@/lib/region";
import { confirmOrder, type PlacedOrder } from "@/lib/orders";
import { stripe } from "@/lib/stripe";
import CartContents from "./CartContents";
import OrderPlaced from "./OrderPlaced";

export const metadata: Metadata = {
  title: "Your cart · Unboxd",
  robots: { index: false, follow: false },
};

// Wait for the visitor's country instead of showing an empty page first (see app/result/[id]/page.tsx).
export const instant = false;

/** The cart opens over the page the visitor is on (components/CartWindow.tsx). This page is for the way back from Stripe and for a link to the cart. */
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
    <div className="mx-auto flex w-full sm:max-w-[440px] flex-1 flex-col md:pt-[22px]">
      <div className="flex items-center justify-between px-5 pb-2 sm:px-[30px]">
        <h1 className={pageTitle}>Your cart</h1>
        <ClosePage />
      </div>
      <CartContents
        products={figureProducts}
        guess={visitorCountry(requestHeaders, typeof country === "string" ? country : null)}
        today={new Date().toISOString()}
      />
    </div>
  );
}
