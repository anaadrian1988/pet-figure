import type { Metadata } from "next";
import Image from "next/image";
import { ArrowLeft, BookOpen } from "lucide-react";
import SiteHeader, { SiteLink } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Storybook preview · Unboxd" };

/** A sample to read while custom storybooks aren't available to create or order. */
export default function StorybookPage() {
  return (
    <main>
      <SiteHeader />
      <div className="mx-auto max-w-[960px] px-4 pb-8 md:pt-6">
        <SiteLink href="/#products" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold">
          <ArrowLeft size={16} aria-hidden /> All gifts
        </SiteLink>
        <article className="grid overflow-hidden rounded-3xl bg-white shadow-sm md:grid-cols-[42%_1fr]">
          <div className="grid place-items-center bg-toy-mint">
            <Image src="/home/product-storybook.webp" alt="The Big Adventure storybook cover" width={400} height={400} className="size-[min(55vw,28svh)] object-contain md:size-full" />
          </div>
          <div className="grid gap-4 p-5 text-[15px] leading-relaxed md:p-10 md:text-base">
            <p className="flex items-center gap-2 text-sm font-bold"><BookOpen size={18} aria-hidden /> Storybook preview</p>
            <h1 className="font-display text-2xl leading-tight md:text-4xl">The big <span className="text-toy-red">adventure</span></h1>
            <p>Biscuit found a map under the sofa. A dotted line led from his favourite cushion to a big red X in the garden.</p>
            <p>He dug until only his tail was showing. At the bottom was a little yellow box. Inside was a note in muddy paw prints.</p>
            <p>“Good digging! Now bring the box back inside. I think I left my biscuit under the sofa.”</p>
            <p className="border-t border-ink/10 pt-4 text-sm text-ink/75">This is a sample story. Personalised books aren’t available to order yet.</p>
          </div>
        </article>
      </div>
    </main>
  );
}
