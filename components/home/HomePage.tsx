import FloatingDoorsBar, { DoorsCtaControl } from "@/components/home/FloatingDoorsBar";
import GiftShelf from "@/components/home/GiftShelf";
import Reveal from "@/components/home/Reveal";
import { VectorStepIcon } from "@/components/home/RetroIcons";
import SiteHeader from "@/components/SiteHeader";
import ProductPicker from "@/components/home/ProductPicker";
import SiteFooter from "@/components/SiteFooter";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";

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
    a: "Really. It takes about 30 seconds, with no sign-up and no card. You get two a day and only pay if you love one.",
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

  return (
    <main className="flex flex-1 flex-col overflow-x-clip *:w-full">
      {/* Phones and small tablets share one layout; the desktop one starts at `md`, like the shelf. */}
      <div className="halftone-soft border-b border-ink/15 pb-6 md:pb-8">
        <SiteHeader />

        <section className="mx-auto max-w-5xl px-4 pt-5 text-center md:px-6 md:pt-8">
          <div className="hero-rise">
            <p className="inline-block -rotate-1 rounded-full border-[1.5px] border-ink bg-toy-yellow px-3.5 py-1 text-xs font-black uppercase tracking-wider">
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

          <div id="hero-doors" className="hero-rise [--hero-order:3] mt-6 flex justify-center md:mt-7">
            <DoorsCtaControl />
          </div>
        </section>

        <GiftShelf />
      </div>

      <ProductPicker />

      {/* Light, airy retro "How it works" on the regular cream background */}
      <section id="how" className="scroll-mt-6 border-t border-ink/15">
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
                  <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-[1.5px] border-ink bg-white">
                    <span className="absolute -left-2.5 -top-2.5 grid h-7 w-7 place-items-center rounded-full border-[1.5px] border-ink bg-toy-yellow font-display text-xs text-ink">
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

      {/* Home FAQ section on regular cream background */}
      <section id="faq" className="scroll-mt-6 border-t border-ink/15">
        <div className="mx-auto max-w-3xl px-4 pb-8 pt-14 sm:px-6 sm:pb-12 sm:pt-20">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">Got questions?</h2>
            <p className="mx-auto mt-2 max-w-md text-sm font-medium text-ink/75 sm:text-base">
              Quick answers before you start.
            </p>
          </div>

          <div className="mt-8 space-y-3 sm:mt-10">
            {HOME_FAQ.map((f) => (
              <details
                key={f.q}
                className="group rounded-2xl border-[1.5px] border-ink bg-white px-4 py-4 open:bg-toy-yellow/15 sm:px-6"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold sm:text-[17px]">
                  <span>{f.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-cream group-open:bg-toy-yellow">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      aria-hidden
                      className="transition-transform duration-150 group-open:rotate-45"
                    >
                      <path d="M6 1.5v9M1.5 6h9" />
                    </svg>
                  </span>
                </summary>
                <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/80 sm:text-[15px]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FloatingDoorsBar />

      <SiteFooter />
    </main>
  );
}
