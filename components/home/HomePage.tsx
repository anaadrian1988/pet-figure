import type { CSSProperties } from "react";
import { headers } from "next/headers";
import DeliveryRule from "@/components/DeliveryRule";
import HomeFaq from "@/components/home/HomeFaq";
import HeroGifts from "@/components/home/HeroGifts";
import HomeHeader, { CreateGiftButton } from "@/components/home/HomeHeader";
import GiftPhotos from "@/components/home/GiftPhotos";
import PhoneToWall from "@/components/home/PhoneToWall";
import Reveal from "@/components/home/Reveal";
import StepIcon, { type StepIconKind } from "@/components/home/StepIcon";
import SiteFooter from "@/components/SiteFooter";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import { visitorCountry } from "@/lib/region";

const STEPS: { icon: StepIconKind; title: string; body: string }[] = [
  { icon: "cards", title: "Pick a gift", body: "A portrait in a style you love, or a mug, a T\u2011shirt or something cosy." },
  { icon: "camera", title: "Add your photo", body: "One good phone photo is enough. Your pet, you or the whole family." },
  { icon: "sparkles", title: "See it for free", body: "See how it looks before you pay. No sign\u2011up, no card." },
  { icon: "truck", title: "Love it? Unbox it", body: "Download your portrait right away, or we'll print your gift and send it to your door." },
];

const title = "font-display text-[25px]/[1.08] sm:text-3xl md:text-4xl lg:text-[40px]/[1.08]";

export default function HomePage() {
  // Not awaited: the page shows at once, and only the prices wait for the country.
  const country = headers().then((sent) => visitorCountry(sent));

  return (
    <main className="flex flex-1 flex-col overflow-x-clip *:w-full">
      <HomeHeader>
        {/* What it is, the button and the first picture on one phone screen. From `md` the pictures sit beside the text. */}
        <div className="mx-auto max-w-6xl pt-2 pb-7 md:grid md:grid-cols-[1fr_1.1fr] md:items-center md:gap-8 md:px-6 md:pt-5 md:pb-16 lg:grid-cols-[468fr_580fr] lg:gap-14">
          <div className="px-4 md:px-0">
            <h1 className="hero-rise text-balance font-display text-[clamp(25px,7.45vw,29px)]/[1.1] min-[500px]:text-[40px]/[1.07] md:text-[34px]/[1.07] lg:text-[42px]/[1.07] xl:text-[46px]/[1.07]">
              Gifts worth unboxing <span className="text-toy-red">for pets &amp; their humans</span>
            </h1>
            <p className="hero-rise [--hero-order:1] mt-2.5 text-pretty font-medium leading-[1.45] text-ink/75 md:mt-4 md:leading-relaxed lg:text-lg">
              Portraits, pillows, mugs, T-shirts and more, custom made from your favourite photos.
            </p>
            <div className="hero-rise [--hero-order:2] mt-[18px] text-center md:mt-6 md:w-[280px] md:max-w-full">
              <CreateGiftButton />
              <p className="mt-2.5 text-sm font-medium text-ink/75">Free preview · No sign-up, no card</p>
            </div>
          </div>
          <div id="gift-cards" className="hero-rise [--hero-order:3] mt-[18px] min-w-0 md:mt-0"><HeroGifts guess={country} /></div>
        </div>

        <PhoneToWall guess={country} />

        {/* The other way in: the gift first, then the photo */}
        <section id="gifts" aria-labelledby="gifts-title" className="scroll-mt-12">
          <div className="mx-auto max-w-6xl px-4 py-11 sm:px-6 md:py-20">
            <h2 id="gifts-title" className={title}>Pick a gift, <span className="text-toy-red max-sm:block">add your photo</span></h2>
            <DeliveryRule guess={country} className="mt-2 text-sm text-ink/75 md:text-base" />
            <div className="mt-5 md:mt-7"><GiftPhotos guess={country} /></div>
          </div>
        </section>

        <section id="how" aria-labelledby="how-title" className="scroll-mt-12">
          <div className="mx-auto max-w-6xl px-4 pb-11 sm:px-6 md:pb-20">
            <h2 id="how-title" className={title}>How it works</h2>
            <p className="mt-2 text-sm font-medium text-ink/75 md:text-base">Four quick steps. Easier than bath time.</p>
            <ol className="mt-6 grid gap-5 md:mt-9 md:grid-cols-2 md:gap-x-8 md:gap-y-7 lg:grid-cols-4 lg:[--reveal-gap:150ms]">
              {STEPS.map((s, i) => (
                <li key={s.title} className="group relative">
                  <Reveal order={i} className="flex gap-4 lg:flex-col">
                    <div className={`relative grid size-11 shrink-0 place-items-center rounded-xl bg-cream-deep ${i % 2 ? "" : "text-toy-red"}`}>
                      <span className="absolute -top-2 -left-2 grid size-[22px] place-items-center rounded-full bg-create-yellow text-xs font-extrabold text-ink">{i + 1}</span>
                      <StepIcon kind={s.icon} />
                    </div>
                    <div>
                      <h3 className="text-[17px]/[1.3] font-bold">{s.title}</h3>
                      <p className="mt-[3px] text-sm/[1.45] font-medium text-pretty text-ink/75 lg:text-[15px]/[1.45]">{s.body}</p>
                    </div>
                  </Reveal>
                  {/* To the next step: down on phones, across in one row. None where the steps stand two by two. */}
                  <span
                    aria-hidden
                    style={{ "--reveal-order": i } as CSSProperties}
                    className="step-line absolute top-[50px] -bottom-3 left-[21px] border-l-[1.5px] border-dashed border-ink/25 group-last:hidden md:hidden lg:top-[21px] lg:-right-5 lg:bottom-auto lg:left-14 lg:block lg:border-t-[1.5px] lg:border-l-0"
                  />
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-12">
          <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-6 md:pb-10">
            <h2 id="faq-title" className={title}>Got questions?</h2>
            <p className="mt-2 text-sm font-medium text-ink/75 md:text-base">Quick answers before you start.</p>
            <div className="mt-[18px] md:mt-7"><HomeFaq guess={country} keptDays={UNPAID_RETENTION_DAYS} /></div>
          </div>
        </section>

        <SiteFooter />
      </HomeHeader>
    </main>
  );
}
