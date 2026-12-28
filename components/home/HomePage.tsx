import { headers } from "next/headers";
import Faq from "@/components/Faq";
import GiftChoices from "@/components/home/GiftChoices";
import HeroPhoto from "@/components/home/HeroPhoto";
import HomeHeader, { CreateGift } from "@/components/home/HomeHeader";
import GiftPricing from "@/components/home/GiftPricing";
import Reveal from "@/components/home/Reveal";
import { VectorStepIcon } from "@/components/home/RetroIcons";
import SiteFooter from "@/components/SiteFooter";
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
      <HomeHeader>
        {/* Phones: photo, title and the three gifts on one screen, above the button that stays at the bottom
            (SiteHeader). The photo takes the height that is left, but at least 60vw: below that the frame or
            the photo on the table would be cut off. From `md` it sits beside the title. */}
        <div className="mx-auto max-w-6xl pb-10 md:px-6 md:pb-14 md:pt-3">
          <div className="grid items-center gap-5 md:grid-cols-[1fr_1.1fr] md:gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
            <HeroPhoto className="h-[clamp(60vw,100svh-440px,101vw)] sm:h-[clamp(60vw,100svh-600px,101vw)] md:order-1 md:aspect-square md:h-auto md:max-h-[clamp(360px,100svh-300px,500px)] md:w-full md:rounded-[34px]" />
            <div className="px-4 md:px-0">
              <h1 className="hero-rise text-balance font-display text-[clamp(25px,7.7vw,30px)] leading-[1.07] min-[500px]:text-[40px] md:text-[34px] lg:text-[42px] xl:text-[47px]">
                Gifts worth unboxing <span className="text-toy-red">for pets &amp; their humans</span>
              </h1>
              <p className="hero-rise [--hero-order:1] mt-4 max-w-[420px] text-pretty font-medium leading-relaxed text-ink/75 max-sm:hidden lg:mt-5 lg:text-lg">
                Portraits, pillows, mugs, T-shirts, storybooks and more, custom made from your favourite photos.
              </p>
              {/* Phones have this button at the bottom of the screen instead (see SiteHeader). */}
              <div className="hero-rise [--hero-order:2] mt-6 flex flex-wrap items-center gap-x-[22px] gap-y-3 max-sm:hidden lg:mt-7">
                <CreateGift className="btn-tint h-[58px] rounded-full bg-toy-red px-10 font-display text-base text-white lg:px-14" />
                <span className="text-[15px] font-semibold text-ink/70">Free preview · No sign-up</span>
              </div>
            </div>
          </div>
          <div className="hero-rise [--hero-order:3] mt-[18px] px-4 md:mt-8 md:px-0">
            <GiftChoices />
          </div>
        </div>
      </HomeHeader>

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
