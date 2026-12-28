import { headers } from "next/headers";
import Faq from "@/components/Faq";
import HomeHeader from "@/components/home/HomeHeader";
import GiftShelf from "@/components/home/GiftShelf";
import GiftPricing from "@/components/home/GiftPricing";
import Reveal from "@/components/home/Reveal";
import { VectorStepIcon } from "@/components/home/RetroIcons";
import ProductPicker from "@/components/home/ProductPicker";
import SiteFooter from "@/components/SiteFooter";
import { SiteLink } from "@/components/SiteHeader";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import { GIFT_PRICE_PLACEHOLDER } from "@/lib/pricing";
import { visitorCountry } from "@/lib/region";

const STEPS = [
  { icon: "palette" as const, title: "Sniff out a gift", body: "Royal, superhero or astronaut? Dozens of themes for portraits, storybooks and action figures." },
  { icon: "camera" as const, title: "Strike a pose", body: "Sit. Stay. Smile! One\u00a0clear\u00a0photo is all it takes." },
  { icon: "gift" as const, title: "Take a free peek", body: "Your preview is ready in about 30 seconds. No sign-up, no card." },
  {
    icon: "truck" as const,
    title: "Love it? Unbox it",
    body: "Download it right away, or have it printed and sent to your door.",
  },
];

/** Light where nothing is at stake; plain and exact about orders, photos and refunds (see app/(legal)). */
const HOME_FAQ = [
  {
    q: "Who can be in the picture?",
    a: "Pets, people, or the whole family in one portrait. Action figures are one to a box, so nobody has to share.",
  },
  {
    q: "What kind of photo works best?",
    a: "Bright, close and in focus, with the whole face showing. A phone photo is perfect. The back of a head, less so.",
  },
  {
    q: "Is the preview really free?",
    a: "Really. It takes about 30 seconds, with no sign-up and no card, and you only pay if you love one.",
  },
  {
    q: "What can I get it on?",
    a: "Everything comes as a download. Portraits also go on walls, mugs, T\u2011shirts, hoodies, pillows and cards. Storybooks become real books, and action figures become stickers and cards.",
  },
  {
    q: "How do I get my order?",
    a: "Downloads are ready as soon as you pay, and we email you a copy. Prints are sent to your door.",
  },
  {
    q: "What happens to my photo?",
    a: `We use it to make your design with AI, and we don't keep the photo. Designs you don't buy are deleted after ${UNPAID_RETENTION_DAYS} days. We never sell your data.`,
  },
  {
    q: "What if I don't love it?",
    a: "You see it before you pay, so you only buy what you love. If something's wrong with your order, tell us within 14 days and we'll fix it or refund you.",
  },
];

export default function HomePage() {
  // Not awaited: the page shows at once, and only the shipping line and the price list wait for the country.
  const country = headers().then((sent) => visitorCountry(sent));

  return (
    <main className="flex flex-1 flex-col overflow-x-clip *:w-full">
      {/* Phones and small tablets share one layout; the desktop one starts at `md`, like the shelf. */}
      <div className="halftone-soft border-b border-ink/15 pb-6 md:pb-8">
        <HomeHeader />

        <section className="mx-auto max-w-5xl px-4 pt-5 text-center md:px-6 md:pt-8">
          <div className="hero-rise">
            <p className="inline-block -rotate-1 rounded-full border-[0.5px] border-ink bg-toy-yellow px-3.5 py-1 text-xs font-black uppercase tracking-wider">
              ★ Free preview · Ready in ~30s · No sign-up
            </p>
          </div>

          <h1 className="hero-rise [--hero-order:1] mx-auto mt-5 text-balance font-display text-[32px] leading-[1.06] md:mt-6 md:text-[44px] lg:text-[54px]">
            Gifts worth unboxing{" "}
            <br className="hidden min-[500px]:inline" />
            <span className="text-toy-red">for pets &amp; their humans</span>
          </h1>

          <p className="hero-rise [--hero-order:2] mx-auto mt-4 max-w-lg text-[15px] font-medium leading-relaxed text-ink/80 md:mt-5 md:text-lg">
            Portraits, pillows, mugs, T-shirts, storybooks and more — custom made from your favourite photos.
          </p>

          <div id="hero-doors" className="hero-rise [--hero-order:3] mt-6 flex justify-center max-sm:hidden md:mt-7">
            <SiteLink href="/#products" className="btn-tint inline-flex w-full max-w-[480px] items-center justify-center rounded-2xl border-[0.5px] border-ink/15 bg-toy-red px-8 py-3.5 font-display text-base text-white md:w-auto md:max-w-none md:px-11 md:text-lg">
              Create a gift <span aria-hidden className="ml-1">→</span>
            </SiteLink>
          </div>
        </section>

        <GiftShelf />
      </div>

      <ProductPicker />

      {/* Light, airy retro "How it works" on the regular cream background */}
      <section id="how" className="scroll-mt-12 section-line">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">How it works</h2>
            <p className="mt-2 text-sm font-medium text-ink/75 sm:text-base">
              Four quick steps. Easier than bath time.
            </p>
          </div>

          <ol className="how-steps relative mx-auto mt-8 grid w-full max-w-[480px] grid-cols-1 gap-5 md:mt-12 md:max-w-[640px] md:grid-cols-2 md:gap-x-8 md:gap-y-9 lg:max-w-none lg:grid-cols-4 lg:gap-8">
            {/* The line behind the icons: it draws from left to right and each step arrives as it gets there. */}
            <div
              aria-hidden
              className="how-line pointer-events-none absolute left-[12.5%] right-[12.5%] top-8 hidden border-t-[1.5px] border-dashed border-ink/20 lg:block"
            />

            {STEPS.map((s, i) => (
              <li key={s.title} className="group">
                <Reveal
                  order={i}
                  className="relative flex items-center gap-4 pl-2.5 text-left md:flex-col md:gap-0 md:pl-0 md:text-center"
                >
                  {/* Phones and small tablets: icon beside the text, with a dashed line down to the next step. */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -bottom-5 left-[42px] top-1/2 border-l-[1.5px] border-dashed border-ink/20 group-last:hidden md:hidden"
                  />
                  <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-[0.5px] border-ink/15 bg-white">
                    <span className="absolute -left-2.5 -top-2.5 grid h-7 w-7 place-items-center rounded-full border-[0.5px] border-ink bg-toy-yellow font-display text-xs text-ink">
                      {i + 1}
                    </span>
                    <VectorStepIcon kind={s.icon} />
                  </div>
                  <div className="min-w-0 flex-1 md:contents">
                    <h3 className="font-display text-base md:mt-4 md:text-lg">{s.title}</h3>
                    <p className="mt-1 w-full text-balance text-sm font-medium leading-snug text-ink/75 md:mt-1.5 md:max-w-[250px] md:leading-relaxed">
                      {s.body}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" aria-labelledby="gift-pricing-title" className="scroll-mt-20 section-line">
        <GiftPricing placeholder={GIFT_PRICE_PLACEHOLDER} guess={country} />
      </section>

      {/* Home FAQ section on regular cream background */}
      <section id="faq" className="scroll-mt-12 section-line">
        <div className="mx-auto max-w-5xl px-4 pb-8 pt-14 sm:px-6 sm:pb-12 sm:pt-20">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">Got questions?</h2>
            <p className="mx-auto mt-2 max-w-md text-sm font-medium text-ink/75 sm:text-base">
              Quick answers before you start.
            </p>
          </div>

          <div className="mt-8 sm:mt-10">
            <Faq items={HOME_FAQ} columns />
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
