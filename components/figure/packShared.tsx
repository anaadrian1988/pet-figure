"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import NotoEmoji from "@/components/NotoEmoji";
import type { AccessoryPack, PackCategory } from "@/lib/presets";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Pieces shared by the pack gallery (/action-figure) and a pack's own page (/action-figure/[pack]).
 * The example pictures are drawn from the box itself until the real example images exist.
 */

/** What every pack can be had as. The first is the boxed figure itself. */
export const FORMATS = ["Digital", "Sticker", "Card"] as const;

/** A soft toy colour behind each category's pictures. */
export const TINT: Record<PackCategory, string> = {
  heroes: "bg-toy-sky",
  fantasy: "bg-toy-lavender",
  jobs: "bg-toy-mint",
  "music-sports": "bg-toy-peach",
  holidays: "bg-toy-mint",
  celebrations: "bg-toy-peach",
  love: "bg-toy-peach",
  family: "bg-toy-lavender",
};

/**
 * Lets a mouse hold a sideways row and drag it, like a finger does on a phone. A drag that moves more
 * than a few pixels does not count as a click, so letting go over a card does not open it. On release
 * the row glides to the nearest card. Touch keeps the browser's own swiping.
 */
export function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    let restore: ReturnType<typeof setTimeout> | undefined;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        clearTimeout(restore);
        el.style.scrollSnapType = "none";
        el.style.scrollBehavior = "auto";
        document.body.style.cursor = "grabbing";
        document.body.style.userSelect = "none";
      }
      if (moved) el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      if (!moved) return;
      // Glide to the card nearest the left edge, then hand back to the browser's snapping.
      const kids = [...el.children] as HTMLElement[];
      const base = kids[0]?.offsetLeft ?? 0;
      const target = kids.reduce((best, k) => {
        const x = k.offsetLeft - base;
        return Math.abs(x - el.scrollLeft) < Math.abs(best - el.scrollLeft) ? x : best;
      }, 0);
      el.scrollTo({ left: target, behavior: "smooth" });
      restore = setTimeout(() => (el.style.scrollSnapType = ""), 450);
    };
    // Swallow the click that ends a drag, before links and buttons inside see it.
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const noNativeDrag = (e: DragEvent) => e.preventDefault();

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", noNativeDrag);
    return () => {
      clearTimeout(restore);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", noNativeDrag);
    };
  }, []);
  return ref;
}

export type Look = { name: string; age: string; photo: string | null };
export const NO_LOOK: Look = { name: "", age: "", photo: null };

/** The boxed figure: the visitor's photo (or the pack's icon) and their name (or the pack's). */
export function LiveBox({ pack, look, className = "w-[58%]" }: { pack: AccessoryPack; look: Look; className?: string }) {
  const age = look.age.trim();
  const title = (look.name.trim() || pack.label).toUpperCase();
  return (
    <div className={`@container relative aspect-[896/1152] overflow-hidden rounded-xl border-[1.5px] border-ink bg-toy-blue ${className}`}>
      <div className="bg-toy-red px-[3cqw] pb-[7cqw] pt-[4cqw] text-center [clip-path:polygon(0_0,100%_0,100%_80%,50%_100%,0_80%)]">
        <div className="mx-auto mb-[2cqw] h-[3cqw] w-[22cqw] rounded-full bg-ink/70" />
        <p className="text-[4.5cqw] font-bold tracking-[0.2em] text-toy-yellow">★ COLLECTOR SERIES ★</p>
        {/* Shrinks with the name's length so long ones still fit on one line. */}
        <p
          className="truncate px-[1cqw] font-display leading-tight text-white [text-shadow:1.5px_1.5px_0_#141414]"
          style={{ fontSize: `${Math.min(13, Math.round(100 / Math.max(title.length, 6)))}cqw` }}
        >
          {title}
        </p>
      </div>
      <div className="mx-[11%] mt-[5cqw] grid aspect-square place-items-center overflow-hidden rounded-[40%] border-2 border-white/70 bg-white/25">
        {look.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local object URL of the visitor's photo
          <img src={look.photo} alt="" className="h-full w-full object-cover" />
        ) : (
          <NotoEmoji emoji={pack.emoji} size={64} className="!h-[34cqw] !w-[34cqw]" />
        )}
      </div>
      <div className="absolute right-[1cqw] top-[36%] grid h-[30cqw] w-[30cqw] rotate-12 place-items-center rounded-full border-[1.5px] border-ink bg-toy-yellow p-[2cqw] text-center text-[4cqw] font-black uppercase leading-tight">
        {pack.tagline}
      </div>
      {age && (
        <div className="absolute bottom-[4cqw] left-[4cqw] rounded border-[1.5px] border-ink bg-white px-[3cqw] py-[1cqw] text-center font-black leading-none">
          <span className="block text-[3.5cqw] text-toy-red">{pack.occasion === "birthday" ? "TURNS" : "AGE"}</span>
          <span className="text-[7cqw]">{age}</span>
        </div>
      )}
      <div className="blister-sheen pointer-events-none absolute inset-0" />
    </div>
  );
}

/** One format's example: the box, the box cut out as a sticker, or the box on a greeting card. */
function FormatPicture({ format, pack, look }: { format: (typeof FORMATS)[number]; pack: AccessoryPack; look: Look }) {
  if (format === "Digital") return <LiveBox pack={pack} look={look} className="w-[54%] -rotate-3" />;
  if (format === "Sticker")
    return (
      <div className="w-[52%] rotate-6 [filter:drop-shadow(4px_0_0_#fff)_drop-shadow(-4px_0_0_#fff)_drop-shadow(0_4px_0_#fff)_drop-shadow(0_-4px_0_#fff)_drop-shadow(0_6px_8px_rgba(20,20,20,0.18))]">
        <LiveBox pack={pack} look={look} className="w-full" />
      </div>
    );
  return (
    <div className="flex w-[58%] -rotate-2 flex-col items-center rounded-md bg-white px-[6%] pb-[5%] pt-[7%] shadow-[0_10px_24px_rgba(20,20,20,0.16)]">
      <LiveBox pack={pack} look={look} className="w-[80%]" />
      <p className="mt-[7%] font-display text-[5cqw] leading-none text-toy-red">One of a kind</p>
    </div>
  );
}

/**
 * A pack's example pictures. Our own touch: the format names sit on the picture as tabs (instead of dots),
 * so people see straight away what they can get, and the photo it was made from is a taped polaroid.
 */
export function ExampleSlider({
  pack,
  look = NO_LOOK,
  big = false,
  className = "aspect-[3/4] rounded-2xl",
}: {
  pack: AccessoryPack;
  look?: Look;
  big?: boolean;
  className?: string;
}) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((s) => (s + d + FORMATS.length) % FORMATS.length);
  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const arrow = `absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-full bg-white/80 text-ink shadow-[0_1px_4px_rgba(20,20,20,0.12)] transition-colors hover:bg-white ${big ? "h-10 w-10" : "h-8 w-8"}`;

  return (
    <div className={`@container relative grid select-none place-items-center overflow-hidden ${TINT[pack.category]} ${className}`}>
      <FormatPicture format={FORMATS[i]} pack={pack} look={look} />

      {/* The photo it was made from; on the pack's page, the visitor's own once added. */}
      <div className={`absolute right-3 top-3 rotate-6 bg-white p-1 pb-3 shadow-[0_2px_6px_rgba(20,20,20,0.15)] ${big ? "w-[4.5rem]" : "w-12"}`}>
        <span className="absolute -top-1.5 left-1/2 h-3 w-7 -translate-x-1/2 -rotate-3 bg-toy-yellow/80" aria-hidden />
        {look.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL
          <img src={look.photo} alt="" className="aspect-square w-full object-cover" />
        ) : (
          <div className="grid aspect-square w-full place-items-center bg-ink/10 text-[8px] font-bold uppercase text-ink/45">photo</div>
        )}
      </div>

      <button
        type="button"
        aria-label={`Previous picture of ${pack.label}`}
        onClick={(e) => {
          stop(e);
          go(-1);
        }}
        className={`${arrow} left-2`}
      >
        <ChevronLeft className={big ? "h-5 w-5" : "h-4 w-4"} strokeWidth={2.5} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={`Next picture of ${pack.label}`}
        onClick={(e) => {
          stop(e);
          go(1);
        }}
        className={`${arrow} right-2`}
      >
        <ChevronRight className={big ? "h-5 w-5" : "h-4 w-4"} strokeWidth={2.5} aria-hidden />
      </button>

      <div className="absolute bottom-2.5 flex gap-0.5 rounded-full bg-white/75 p-0.5 shadow-[0_1px_4px_rgba(20,20,20,0.1)]">
        {FORMATS.map((f, n) => (
          <button
            key={f}
            type="button"
            aria-pressed={i === n}
            onClick={(e) => {
              stop(e);
              setI(n);
            }}
            className={`rounded-full px-2.5 py-0.5 font-bold transition-colors ${big ? "text-xs" : "text-[11px]"} ${i === n ? "bg-ink text-white" : "text-ink/65 hover:text-ink"}`}
          >
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A gallery card: the slider, the pack's name and a Create button, all opening the pack's page. */
export function PackCard({ pack }: { pack: AccessoryPack }) {
  return (
    <Link href={`/action-figure/${pack.id}`} className="group block snap-start">
      <div className="transition-transform duration-500 group-hover:-translate-y-1">
        <ExampleSlider pack={pack} />
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 px-1">
        <span className="truncate text-lg font-bold">{pack.label}</span>
        <span className="shrink-0 rounded-full bg-create-yellow px-4 py-1.5 font-display text-xs/5 tracking-[0.4px] transition-colors group-hover:bg-[var(--logo-yellow)]">
          Create
        </span>
      </div>
    </Link>
  );
}
