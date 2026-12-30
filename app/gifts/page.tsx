import type { Metadata } from "next";
import { headers } from "next/headers";
import GiftCards from "@/components/gifts/GiftCards";
import { pageTitle } from "@/components/pageTitle";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { visitorCountry } from "@/lib/region";

export const metadata: Metadata = {
  title: "Mugs, T-shirts and more from your photo · Unboxd",
  description: "Mugs, glasses, T-shirts, hoodies, pillows, blankets and pet bowls with your pet, your family or you, drawn from your own photo.",
};

export default function GiftsPage() {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 pt-2 pb-6 sm:px-6 md:pt-4">
        <h1 className={pageTitle}>Choose a gift</h1>
        <p className="mt-1 mb-4 text-[14px]/[1.4] font-medium text-ink/70 md:mb-6 md:text-[16px]">Then add your photo. The preview is free.</p>
        <GiftCards eager guess={headers().then((sent) => visitorCountry(sent))} />
      </section>
      <SiteFooter />
    </main>
  );
}
