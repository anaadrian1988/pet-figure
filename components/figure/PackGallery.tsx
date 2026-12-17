"use client";

import NotoEmoji from "@/components/NotoEmoji";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { PackCard, useDragScroll } from "@/components/figure/packShared";
import Faq from "@/components/Faq";
import MyFigures from "@/components/MyFigures";
import { POPULAR_PACK_IDS, PRESETS, type AccessoryPack, type PackCategory } from "@/lib/presets";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * The action figure page (/action-figure): a gallery of packs in three shelves. Each card is the pack's
 * preview, with its own slides per format, and opens the pack's own page (/action-figure/[pack]) where
 * the photo is added.
 */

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
    a: "Yes. Your photo comes with you: open another pack and make it there.",
  },
  {
    q: "Can I add a name and age?",
    a: "Yes, once your figure is ready. Type them on the result page and the box updates straight away.",
  },
  {
    q: "Can more than one be in the box?",
    a: "One per photo for now: one pet or one person per figure.",
  },
];

const byCategory = (cats: PackCategory[]) => PRESETS.filter((p) => cats.includes(p.category));

const SHELVES: { title: string; line: string; emojis: string[]; band: string; packs: AccessoryPack[] }[] = [
  {
    title: "Most loved",
    line: "The packs everyone starts with.",
    emojis: ["🦸", "🚀", "🧙"],
    band: "bg-toy-yellow/25",
    packs: POPULAR_PACK_IDS.map((id) => PRESETS.find((p) => p.id === id)!).filter(Boolean),
  },
  {
    title: "Dress up",
    line: "Heroes, fantasy, jobs, music and sport.",
    emojis: ["🏴‍☠️", "🧑‍🚒", "🎸"],
    band: "bg-toy-sky/45",
    packs: byCategory(["heroes", "fantasy", "jobs", "music-sports"]).filter((p) => !POPULAR_PACK_IDS.includes(p.id)),
  },
  {
    title: "Special days",
    line: "Birthdays, holidays, love and family.",
    emojis: ["🎂", "🎅", "💘"],
    band: "bg-toy-peach/45",
    packs: byCategory(["holidays", "celebrations", "love", "family"]),
  },
];

function Shelf({ shelf }: { shelf: (typeof SHELVES)[number] }) {
  const row = useDragScroll<HTMLDivElement>();
  const scroll = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.9, behavior: "smooth" });
  const arrow = "btn-tint grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-[0_1px_4px_rgba(20,20,20,0.12)]";

  return (
    <section className="mt-10 first:mt-8">
      {/* A soft shelf label instead of a photo banner: title, one line, three mascots and the row's arrows. */}
      <div className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-4 sm:px-7 ${shelf.band}`}>
        <div className="min-w-0">
          <h2 className="font-display text-xl sm:text-2xl">{shelf.title}</h2>
          <p className="mt-0.5 text-sm font-medium text-ink/65">
            {shelf.line} <span className="whitespace-nowrap text-ink/45">· {shelf.packs.length} packs</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <div className="hidden -space-x-2 sm:flex" aria-hidden>
            {shelf.emojis.map((e, n) => (
              <NotoEmoji key={e} emoji={e} size={40} className={n % 2 ? "rotate-6" : "-rotate-6"} />
            ))}
          </div>
          <div className="hidden gap-1.5 md:flex">
            <button type="button" aria-label={`Earlier ${shelf.title} packs`} onClick={() => scroll(-1)} className={arrow}>
              <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={2.5} aria-hidden />
            </button>
            <button type="button" aria-label={`More ${shelf.title} packs`} onClick={() => scroll(1)} className={arrow}>
              <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2.5} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* One row that scrolls sideways; the next card peeks in so it is clear there is more. */}
      <div
        ref={row}
        className="mt-5 grid cursor-grab snap-x snap-mandatory auto-cols-[calc((100%-1rem)/1.25)] grid-flow-col gap-4 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] sm:auto-cols-[calc((100%-2.5rem)/2.4)] md:auto-cols-[calc((100%-2.5rem)/3.4)] lg:gap-5 lg:auto-cols-[calc((100%-3.75rem)/3.6)] [&::-webkit-scrollbar]:hidden"
      >
        {shelf.packs.map((p) => (
          <PackCard key={p.id} pack={p} />
        ))}
      </div>
    </section>
  );
}

export default function PackGallery() {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />

      <div className="mx-auto max-w-5xl px-4 pb-16 pt-4 md:px-6 md:pt-8">
        <div className="text-center">
          <h1 className="font-display text-2xl leading-tight sm:text-4xl">
            Pick your <span className="text-toy-red">action figure</span> pack
          </h1>
          <p className="mt-3 flex justify-center gap-x-4 whitespace-nowrap text-xs font-medium text-ink/70 sm:gap-x-6 sm:text-sm">
            <span>
              <span className="text-emerald-600">✓</span> Free preview
            </span>
            <span>
              <span className="text-emerald-600">✓</span> No sign-up
            </span>
            <span>
              <span className="text-emerald-600">✓</span> Pets and people
            </span>
          </p>
        </div>

        {SHELVES.map((s) => (
          <Shelf key={s.title} shelf={s} />
        ))}
      </div>

      {/* Figures made earlier in this browser (renders nothing for first-time visitors). */}
      <div id="my-figures" className="scroll-mt-20 pb-8">
        <MyFigures title="Your figures" />
      </div>

      {/* Figure-only questions, styled like the home page FAQ (the general ones are there). */}
      <section className="border-t border-ink/15">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <h2 className="text-center font-display text-2xl sm:text-3xl">About your figure</h2>
          <div className="mt-8">
            <Faq items={FAQ} />
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
