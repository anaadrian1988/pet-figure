"use client";

import type { PackExamples } from "@/lib/packExamples";
import Link from "next/link";
import { useEffect, useState } from "react";
import CollectorCard, { boxes, PackArtwork } from "./CollectorCard";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { useDragScroll, useSwipe } from "@/components/figure/packShared";
import Faq from "@/components/Faq";
import { POPULAR_PACK_IDS, PRESETS, type PackCategory } from "@/lib/presets";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Only figure-specific questions here; the general ones live in the home page FAQ. */
const FAQ = [
  {
    q: "Is it a real toy?",
    a: "It’s a picture of you boxed up like a retro toy. No batteries, no tiny shoes to lose.",
  },
  {
    q: "What can I order?",
    a: "Download your figure without a watermark, or order a sticker or greeting card. Both printed options include the digital download for free.",
  },
  {
    q: "Can I try a different pack?",
    a: "Yes. While you’re in this tab, you can reuse your photo in another pack.",
  },
  {
    q: "Can I add a name and age?",
    a: "Yes. Once your preview is ready, add either or both and choose Update. It’s free.",
  },
  {
    q: "Can more than one be in the box?",
    a: "Each box stars one pet or one person. Everyone gets the spotlight.",
  },
];

const byCategory = (cats: PackCategory[]) => PRESETS.filter((p) => cats.includes(p.category));

const SHELVES = [
  {
    id: "featured",
    title: "Featured",
    packs: POPULAR_PACK_IDS.map((id) => PRESETS.find((p) => p.id === id)!).filter(Boolean),
  },
  {
    id: "dress-up",
    title: "Dress up",
    packs: byCategory(["heroes", "fantasy", "jobs", "music-sports"]).filter((p) => !POPULAR_PACK_IDS.includes(p.id)),
  },
  {
    id: "special-days",
    title: "Special days",
    packs: byCategory(["holidays", "celebrations", "love", "family"]),
  },
];

type GalleryProps = { examples: PackExamples };

function PackPicker({ examples }: GalleryProps) {
  const [shelf, setShelf] = useState(SHELVES[0]);
  const [index, setIndex] = useState(0);
  const row = useDragScroll<HTMLDivElement>({ previewMomentum: true });
  const swipe = useSwipe((step) => select(index + step));
  const { packs } = shelf;
  const pack = packs[index];
  const example = examples[pack.id];
  const [number, colour, description] = boxes[pack.id];

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    // Hide fragments of labels at the edges. Fade only toward more packs.
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        target.toggleAttribute("data-partial", intersectionRatio < 0.6);
        if (target === el.firstElementChild) el.toggleAttribute("data-more-left", intersectionRatio < 0.98);
        if (target === el.lastElementChild) el.toggleAttribute("data-more-right", intersectionRatio < 0.98);
      }
    }, { root: el, threshold: [0.6, 0.98] });
    for (const card of el.children) observer.observe(card);
    return () => observer.disconnect();
  }, [row, shelf]);

  function select(next: number) {
    const position = (next + packs.length) % packs.length;
    setIndex(position);
    const el = row.current;
    if (!el) return;
    const card = el.children[position].getBoundingClientRect();
    const bounds = el.getBoundingClientRect();
    if (card.left < bounds.left - 1 || card.right > bounds.right + 1) {
      const inset = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
      const left = inset > 0 && card.right > bounds.right
        ? card.right - bounds.right + inset
        : card.left - bounds.left - inset;
      el.scrollBy({ left });
    }
  }

  return (
    <section aria-label="Choose a pack" className="pack-picker">
      <div className="pack-groups" role="group" aria-label="Pack collections">
        {SHELVES.map((group) => (
          <button
            key={group.id}
            type="button"
            aria-pressed={group.id === shelf.id}
            onClick={() => {
              if (group.id === shelf.id) return;
              setShelf(group);
              setIndex(0);
              row.current?.scrollTo({ left: 0, behavior: "instant" });
            }}
          >
            {group.title} <span>{group.packs.length}</span>
          </button>
        ))}
      </div>

      <div className={`pack-spotlight collector-${colour}`}>
        <div className="pack-stage" aria-hidden {...swipe}>
          <PackArtwork pack={pack} example={example} />
        </div>

        <div className="pack-details">
          <div aria-live="polite" aria-atomic="true">
            <p className="pack-edition">Collector series &nbsp; / &nbsp; No. {String(number).padStart(2, "0")}</p>
            <h2>{pack.label}</h2>
            <p className="pack-copy">{description}</p>
          </div>
          <Link className="pack-create" href={`/action-figure/${pack.id}`} aria-label={`Create ${pack.label}`}>
            Create
          </Link>
        </div>

        {[{ step: -1, Icon: ChevronLeft }, { step: 1, Icon: ChevronRight }].map(({ step, Icon }) => (
          <button
            key={step}
            type="button"
            className={`pack-arrow ${step === -1 ? "pack-prev" : "pack-next"}`}
            aria-label={step === -1 ? "Previous pack" : "Next pack"}
            onClick={() => select(index + step)}
          >
            <Icon size={20} strokeWidth={2.5} aria-hidden />
          </button>
        ))}
      </div>

      <div className="pack-rail">
        <div
          ref={row}
          role="radiogroup"
          aria-label={`${shelf.title} packs`}
          className="pack-strip"
          onKeyDown={(event) => {
            const keys: Record<string, number> = {
              ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1, ArrowDown: index + 1,
              Home: 0, End: packs.length - 1,
            };
            const next = keys[event.key];
            if (next === undefined) return;
            event.preventDefault();
            select(next);
            row.current?.querySelectorAll("button")[(next + packs.length) % packs.length].focus({ preventScroll: true });
          }}
        >
          {packs.map((item, i) => (
            <button
              type="button"
              key={item.id}
              role="radio"
              aria-checked={index === i}
              tabIndex={index === i ? 0 : -1}
              className={`pack-option collector-${boxes[item.id][1]}`}
              onClick={() => select(i)}
            >
              <span className="pack-thumb"><CollectorCard pack={item} src={examples[item.id]?.box} /></span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function PackGallery({ examples }: GalleryProps) {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />

      <div className="mx-auto max-w-[1032px] px-4 pb-10 pt-4 sm:pt-8">
        <div className="text-center">
          <h1 className="font-display text-[clamp(21px,6.2vw,38px)] leading-tight">
            Pick your <span className="whitespace-nowrap text-toy-red">action figure</span>
          </h1>
          <p className="mt-3 text-[13px] font-medium text-ink/75 sm:text-base">
            One pet or person per box. Your preview is free.
          </p>
        </div>
        <PackPicker examples={examples} />
      </div>

      {/* Figure-only questions, styled like the home page FAQ (the general ones are there). */}
      <section className="border-t border-ink/15">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <h2 className="text-center font-display text-2xl sm:text-3xl">About your figure</h2>
          <div className="mt-8">
            <Faq items={FAQ} still />
          </div>
        </div>
      </section>

      <SiteFooter still />
    </main>
  );
}
