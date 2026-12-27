import type { Metadata } from "next";
import { headers } from "next/headers";
import SiteHeader from "@/components/SiteHeader";
import { figureProducts } from "@/lib/pricing";
import { visitorCountry } from "@/lib/region";
import Cart from "./Cart";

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
  const [requestHeaders, { country }] = await Promise.all([headers(), searchParams]);
  return <Cart products={figureProducts} country={visitorCountry(requestHeaders, typeof country === "string" ? country : null)} />;
}
