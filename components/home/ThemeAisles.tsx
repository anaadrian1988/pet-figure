"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PawIcon } from "@/components/home/ToyIcons";
import { MiniDoorIcon, RetroEmojiSvg } from "@/components/home/RetroIcons";
import { CATEGORIES, type Theme, type ThemeCategory } from "@/lib/themes";

/** Bespoke blister-pack collector card for the live Action Figure theme (replaces placeholder emoji). */
function ActionFigureArt() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-toy-blue">
      {/* Red collector chevron header */}
      <div className="bg-toy-red px-2 pb-4 pt-2.5 text-center [clip-path:polygon(0_0,100%_0,100%_78%,50%_100%,0_78%)]">
        <p className="text-[8px] font-extrabold tracking-[0.18em] text-toy-yellow">★ COLLECTOR SERIES ★</p>
        <p className="font-display text-lg leading-tight text-white [text-shadow:2px_2px_0_#141414]">BISCUIT</p>
      </div>

      {/* Moulded clear blister dome */}
      <div className="relative mx-auto mt-2 grid w-[62%] aspect-square place-items-center rounded-[42%] border-[3px] border-white/75 bg-white/25 shadow-[inset_0_4px_10px_rgba(255,255,255,0.45)]">
        <PawIcon size="56px" color="#7a4a2a" />
      </div>

      {/* Starburst badge */}
      <div className="absolute right-2 top-[34%] grid h-11 w-11 rotate-12 place-items-center rounded-full border-2 border-ink bg-toy-yellow p-1 text-center text-[6.5px] font-black uppercase leading-tight shadow-[2px_2px_0_#141414]">
        SUPER HERO
      </div>

      {/* Age badge */}
      <div className="absolute bottom-2.5 left-2.5 rounded-md border-2 border-ink bg-white px-1.5 py-0.5 text-center font-black leading-none shadow-[1.5px_1.5px_0_#141414]">
        <span className="block text-[6px] text-toy-red">AGE</span>
        <span className="text-[11px]">3+</span>
      </div>

      <div className="blister-sheen pointer-events-none absolute inset-0" />
    </div>
  );
}

/** Placeholder art until real fal example renders exist: 2×2 scene cards or one framed collector piece. */
function Art({ theme }: { theme: Theme }) {
  if (theme.id === "action-figure") {
    return <ActionFigureArt />;
  }
  if (theme.kind === "statement") {
    return (
      <div className="halftone-soft grid h-full place-items-center p-4">
        <div className="grid aspect-[4/5] w-[66%] -rotate-1 place-items-center rounded-lg border-[3px] border-ink bg-white shadow-[3px_3px_0_#141414]">
          <RetroEmojiSvg emoji={theme.art[0]} size={62} />
        </div>
      </div>
    );
  }
  return (
    <div className="halftone-soft grid h-full grid-cols-2 grid-rows-2 gap-2.5 p-3">
      {theme.art.map((a, i) => (
        <div
          key={i}
          className="grid place-items-center rounded-lg border-2 border-ink bg-white shadow-[2px_2px_0_#141414]"
          style={{ transform: `rotate(${[-2, 2, 1.5, -1.5][i % 4]}deg)` }}
        >
          <RetroEmojiSvg emoji={a} size={36} />
        </div>
      ))}
    </div>
  );
}

/** One theme as a collectible toy box: hang-tab slot, art window, kind badge, title, blurb, and CTA. */
function ThemeCard({ theme }: { theme: Theme }) {
  const isLive = Boolean(theme.href);
  const body = (
    <div className="flex h-full flex-col">
      {/* Toy-shop pegboard hang slot */}
      <div aria-hidden className="mx-auto mb-2 h-2 w-10 rounded-full border-2 border-ink/80 bg-cream" />

      <div className={`relative aspect-[3/4] overflow-hidden rounded-xl border-[3px] border-ink ${theme.tint}`}>
        <Art theme={theme} />

        {/* Corner pill: LIVE sticker at bottom-right (keeps collector header clear), or format badge */}
        {isLive ? (
          <span className="absolute bottom-2 right-2 -rotate-2 rounded-full border-2 border-ink bg-toy-yellow px-2 py-0.5 text-[10px] font-black uppercase tracking-wide shadow-[2px_2px_0_#141414]">
            ★ Live now
          </span>
        ) : (
          <span className="absolute right-2 top-2 rounded-full border-2 border-ink/70 bg-white/90 px-2 py-0.5 text-[10px] font-extrabold text-ink/75">
            {theme.kind === "set" ? "6 scenes" : "1 piece"}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-2.5 px-0.5">
        <div>
          <p className="font-display text-[15px] leading-tight text-ink">{theme.label}</p>
          <p className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-ink/70">{theme.blurb}</p>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[11px] font-bold text-ink/55">
            {isLive ? "Free preview" : theme.kind === "set" ? "Scene pack" : "Collector print"}
          </span>
          {isLive ? (
            <span className="rounded-lg border-2 border-ink bg-toy-yellow px-2.5 py-1 font-display text-xs shadow-[2px_2px_0_#141414]">
              Create →
            </span>
          ) : (
            <span className="rounded-lg border-2 border-ink/25 bg-cream px-2.5 py-1 font-display text-[11px] text-ink/55">
              Soon
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (theme.href) {
    return (
      <Link
        href={theme.href}
        className="toy-card-interactive block h-full rounded-2xl border-[3px] border-ink bg-white p-3"
      >
        {body}
      </Link>
    );
  }
  return (
    <div className="block h-full rounded-2xl border-[3px] border-ink/75 bg-white/85 p-3 shadow-[3px_3px_0_rgba(20,20,20,0.45)]">
      {body}
    </div>
  );
}

function Arrow({ dir, disabled, onClick }: { dir: -1 | 1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir < 0 ? "Previous themes" : "Next themes"}
      className={`grid h-10 w-10 place-items-center rounded-full border-[3px] border-ink bg-white font-display text-lg transition ${
        disabled
          ? "cursor-not-allowed opacity-35"
          : "toy-btn"
      }`}
    >
      {dir < 0 ? "←" : "→"}
    </button>
  );
}

/** One aisle: a sign hanging on two strings, then a sideways row of theme boxes (smart arrows when scrollable). */
function Aisle({ category }: { category: ThemeCategory }) {
  const row = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncScrollState = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    syncScrollState();
    const ro = new ResizeObserver(syncScrollState);
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncScrollState]);

  const scroll = (dir: -1 | 1) => row.current?.scrollBy({ left: dir * 268, behavior: "smooth" });
  const hasOverflow = canPrev || canNext;

  return (
    <section id={category.id} className="mt-10 scroll-mt-6" aria-label={`${category.label} themes`}>
      <div className="flex items-end justify-between gap-4">
        {/* The aisle sign hangs on two strings, like the shelf labels. */}
        <div className="flex flex-col items-start">
          <div className="flex w-full justify-between px-6" aria-hidden>
            <span className="h-4 w-[2px] bg-ink" />
            <span className="h-4 w-[2px] bg-ink" />
          </div>
          <h3 className="-rotate-1 inline-flex items-center whitespace-nowrap rounded-[6px_6px_12px_12px] border-[3px] border-ink bg-toy-red px-4 py-1 font-display text-xl text-white shadow-[3px_3px_0_#141414] md:text-2xl">
            <MiniDoorIcon kind={category.id === "pets" ? "paw" : "humans"} onDark />
            {category.label}
          </h3>
        </div>

        {hasOverflow && (
          <div className="hidden gap-2 sm:flex">
            <Arrow dir={-1} disabled={!canPrev} onClick={() => scroll(-1)} />
            <Arrow dir={1} disabled={!canNext} onClick={() => scroll(1)} />
          </div>
        )}
      </div>

      <p className="mt-3 text-sm font-medium text-ink/75">{category.blurb}</p>

      {/* Bleeds to the screen edge on phones so the next box peeks in (big 70vw cards on mobile like evertiles). */}
      <ul
        ref={row}
        onScroll={syncScrollState}
        className="-mx-4 mt-3 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-5 pt-2 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {category.themes.map((t) => (
          <li key={t.id} className="w-[70vw] max-w-[264px] flex-none snap-start sm:w-[252px] lg:w-[264px]">
            <ThemeCard theme={t} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The home page's theme picker: one aisle of themes for Pets and one for Humans. */
export default function ThemeAisles() {
  return (
    <section id="themes" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-14 sm:px-6 sm:py-16">
      <div className="text-center">
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">Who&apos;s in the photo?</h2>
        <p className="mx-auto mt-2 max-w-md text-sm font-medium text-ink/75 sm:text-base">
          Pick a theme, add one photo, keep your favourites. Then put them on a print, a mug, a tee or a pillow.
        </p>
      </div>
      {CATEGORIES.map((c) => (
        <Aisle key={c.id} category={c} />
      ))}
    </section>
  );
}
