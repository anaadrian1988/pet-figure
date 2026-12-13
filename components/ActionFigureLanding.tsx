import Image from "next/image";
import GeneratorForm from "@/components/GeneratorForm";
import MyFigures from "@/components/MyFigures";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import FloatingDoorsBar from "@/components/home/FloatingDoorsBar";

function MockCard({ name, emoji, tag, rotate, className = "" }: { name: string; emoji: string; tag: string; rotate: string; className?: string }) {
  return (
    <div
      className={`relative aspect-[896/1152] w-40 shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-ink bg-toy-blue sm:w-48 md:w-[min(15rem,calc((100cqw+2rem)/2))] ${rotate} ${className}`}
      aria-hidden
    >
      <div className="bg-toy-red px-2 pb-3 pt-2 text-center [clip-path:polygon(0_0,100%_0,100%_80%,50%_100%,0_80%)]">
        <div className="mx-auto mb-1 h-2 w-10 rounded-full bg-ink/70" />
        <p className="text-[8px] font-bold tracking-[0.2em] text-toy-yellow">★ COLLECTOR SERIES ★</p>
        <p className="font-display text-xl leading-tight text-white [text-shadow:2px_2px_0_#141414]">{name}</p>
      </div>
      <div className="mx-5 mt-3 grid aspect-square place-items-center rounded-[40%] border-2 border-white/70 bg-white/25 text-6xl shadow-[inset_0_4px_10px_rgba(255,255,255,0.4)]">
        {emoji}
      </div>
      <div className="absolute right-1 top-[34%] grid h-14 w-14 rotate-12 place-items-center rounded-full border-[1.5px] border-ink bg-toy-yellow p-1 text-center text-[7px] font-black leading-tight">
        {tag}
      </div>
      <div className="absolute bottom-2 left-2 rounded-md border-[1.5px] border-ink bg-white px-1.5 py-0.5 text-center font-black leading-none">
        <span className="block text-[6px] text-toy-red">AGE</span>
        <span className="text-xs">4</span>
      </div>
      <div className="blister-sheen pointer-events-none absolute inset-0" />
    </div>
  );
}

/** Who the figure is for. Icons: Noto Emoji (Apache 2.0), licence in public/icons/noto/LICENSE. */
const WELCOME: [string, string][] = [
  ["dog", "Dogs"],
  ["cat", "Cats"],
  ["bunny", "Bunnies"],
  ["parrot", "Birds"],
  ["human", "Humans, if they behave"],
];
const ANIMALS = WELCOME.slice(0, 4);

/** Only figure-specific questions here; the general ones live in the home page FAQ. */
const FAQ = [
  {
    q: "Is it a real toy?",
    a: "No, it's a picture of you boxed up like one. No batteries, no tiny shoes to lose.",
  },
  {
    q: "What can I order?",
    a: "Your figure as a digital download with no watermark, or printed on a sticker or a card. You'll see your figure on each product before you pay.",
  },
  {
    q: "Can I try a different pack?",
    a: "Yes. You get 2 free previews a day, and each one can use a different pack.",
  },
  {
    q: "Can more than one be in the box?",
    a: "One per photo for now: one pet or one person per figure.",
  },
];

/**
 * The action-figure landing page with the generator form. Shown at /action-figure.
 */
export default function ActionFigureLanding() {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      {/* Hero stage */}
      <div className="halftone-soft">
        <SiteHeader />

        <section className="mx-auto grid max-w-5xl gap-10 px-4 pb-12 pt-4 md:grid-cols-2 md:items-start md:pt-8">
          <div className="min-w-0">
            <p className="inline-block -rotate-1 whitespace-nowrap rounded-full border-[1.5px] border-ink bg-toy-yellow px-3 py-1 text-[11px] font-black uppercase tracking-wide sm:px-3.5 sm:text-xs sm:tracking-wider">
              ★ Free preview · Ready in ~30s · No sign-up
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.04] sm:text-5xl">
              Turn any photo into a boxed <span className="text-toy-red">retro action figure</span>
            </h1>
            <p className="mt-4 max-w-md text-base font-medium text-ink/80 sm:text-lg">
              Upload a photo of you, your human or any friend, and we&apos;ll box them up with their name, age and accessories. The gift nobody saw coming.
            </p>

            {/* Phones and small screens: one wrapping line. */}
            <p className="mt-5 inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-2xl border-[1.5px] border-ink/20 bg-white/80 px-3.5 py-1.5 text-xs font-bold sm:text-sm md:hidden">
              {WELCOME.map(([icon, label], i) => (
                <span key={icon} className="inline-flex items-center gap-1">
                  <Image src={`/icons/noto/${icon}.svg`} alt="" width={20} height={20} className="h-5 w-5" />
                  {label}
                  {i < WELCOME.length - 1 && <span className="ml-0.5 text-ink/40">·</span>}
                </span>
              ))}
            </p>
            {/* Two-column layout: two set rows (the animals, then humans) so the box fits its text and no dot hangs at a line end. */}
            <div className="mt-5 hidden flex-col gap-1 rounded-2xl border-[1.5px] border-ink/20 bg-white/80 px-3.5 py-1.5 text-sm font-bold md:inline-flex">
              <span className="flex items-center gap-x-1.5 whitespace-nowrap">
                {ANIMALS.map(([icon, label], i) => (
                  <span key={icon} className="inline-flex items-center gap-1">
                    <Image src={`/icons/noto/${icon}.svg`} alt="" width={20} height={20} className="h-5 w-5" />
                    {label}
                    {i < ANIMALS.length - 1 && <span className="ml-0.5 text-ink/40">·</span>}
                  </span>
                ))}
              </span>
              <span className="inline-flex items-center gap-1">
                <Image src={`/icons/noto/${WELCOME[4][0]}.svg`} alt="" width={20} height={20} className="h-5 w-5" />
                {WELCOME[4][1]}
              </span>
            </div>

            {/* Card fan */}
            {/* @container: in the two-column layout the two cards size themselves to fill this column, lined up
                with the text above and never overlapping the form (px-3 leaves room for the tilted corners). */}
            <div className="@container relative mt-8 flex justify-center md:justify-start md:px-3">
              <MockCard name="BISCUIT" emoji="🐶" tag="SUPER HERO EDITION" rotate="-rotate-6" className="z-10" />
              <MockCard name="LUNA" emoji="🐱" tag="SPACE EXPLORER" rotate="rotate-3 -ml-8 mt-6" />
            </div>
          </div>

          <div id="make" className="min-w-0 scroll-mt-20">
            <GeneratorForm />
          </div>
        </section>
      </div>

      {/* Figures made earlier in this browser (renders nothing for first-time visitors) */}
      <div id="my-figures" className="scroll-mt-20 pb-8">
        <MyFigures title="Your figures" />
      </div>

      {/* Figure-only questions, styled like the home page FAQ (the general ones are there). */}
      <section className="border-t border-ink/15">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <h2 className="text-center font-display text-2xl sm:text-3xl">About your figure</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((f) => (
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

      {/* The same floating red button as the home page, once the form has scrolled away. */}
      <FloatingDoorsBar watchId="make" label="Make my figure →" href="#make" />

      <SiteFooter />

    </main>
  );
}
