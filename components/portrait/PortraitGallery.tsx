"use client";

import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import BackLink from "@/components/BackLink";
import { useDragScroll, useSwipe } from "@/components/figure/packShared";
import { pageTitle } from "@/components/pageTitle";
import SiteHeader from "@/components/SiteHeader";
import { useReadyWindow } from "@/components/useReadyWindow";
import { PORTRAIT_SHELVES, scenesOf, type PortraitTheme } from "@/lib/portraits";
import AllPortraits from "./AllPortraits";
import { CloseUp } from "./PortraitDialog";
import { Framed, ThemeRoom } from "./Wall";

/** The chosen theme, large: its example on the wall, its name and Create. */
function Spotlight({ theme, position, count, onStep }: { theme: PortraitTheme; position: number; count: number; onStep: (step: number) => void }) {
  const [selected, setSelected] = useState({ theme: theme.id, index: 0 });
  const example = selected.theme === theme.id ? selected.index : 0;
  const swipe = useSwipe(onStep);
  // The other examples come shortly after the page, so a tap on one shows it at once.
  const [ready, setReady] = useReadyWindow();
  const examples = theme.examples ?? [];
  const picture = examples[example];
  const pack = theme.kind === "pack";
  const subject = pack ? (theme.suits === "Pets, people" ? "One pet or person" : theme.suits === "Pets" ? "One pet" : "One person")
    : theme.id === "side-by-side" ? "Person + pet" : "Solo or group";

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-white shadow-[inset_0_0_0_1px_#14141409,0_6px_16px_#47330d0d] [--stage:clamp(150px,100svh-450px,100vw)] md:grid md:grid-cols-[55%_1fr] md:items-center md:[--stage:clamp(380px,100svh-270px,560px)]">
      <div className="relative">
        <div className="cursor-grab touch-pan-y touch-pinch-zoom select-none" {...swipe}>
          {/* The examples lie on top of each other. The new one fades in over the last one, its small photo included. */}
          <div className="relative isolate h-(--stage)">
            {(examples.length ? examples : [null]).map((_, i) => (i === example || ready) && (
              <div key={`${theme.id}-${i}`} aria-hidden={i !== example} className={`absolute inset-0 ${i === example
                ? "z-1 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-out" : "opacity-0 motion-safe:transition-opacity motion-safe:delay-200 motion-safe:duration-0"}`}>
                <ThemeRoom theme={theme} view="wide" example={i} eager sizes="(max-width: 767px) 175vw, 1040px"
                  className={`h-full [--hang:46%] [&_.room-photo]:w-[20cqmin] ${pack ? "" : "max-md:[--larger:1.9]"}`} />
              </div>
            ))}
          </div>
        </div>
        <CloseUp title={theme.name}>
          <div className={pack ? "grid grid-cols-2 gap-3" : "mx-auto max-w-[52dvh]"}>
            {scenesOf(theme).slice(0, 4).map((scene, i) => (
              <div key={scene.label}>
                <div role="img" aria-label={pack ? scene.label : picture?.label ?? scene.label}
                  className={`relative [container-type:inline-size] ${pack ? "aspect-square" : picture?.wide ? "aspect-[4/3]" : "aspect-[3/4]"}`}>
                  <div className={pack ? "[--cm:5cqw]" : picture?.wide ? "[--cm:1.85cqw]" : "[--cm:2.94cqw]"}>
                    <Framed frame={picture?.wide ? "oak" : "black"} width={pack ? 20 : picture?.wide ? 54 : 34} height={pack ? 20 : picture?.wide ? 40 : 46} picture={picture ? { src: picture.pictures[i] } : { scene }} sizes="(max-width: 640px) 94vw, 640px" eager />
                  </div>
                </div>
                {pack && <p className="mt-1 text-center text-sm font-bold">{scene.label}</p>}
              </div>
            ))}
          </div>
        </CloseUp>
      </div>
      <div className="relative px-4 pt-4 pb-4 max-[350px]:py-3 md:py-4 md:pr-[60px] md:pl-5 lg:pl-9">
        <div aria-live="polite" aria-atomic="true">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[clamp(9px,2.6vw,10px)] font-extrabold tracking-[.02em] text-[#6a4bb0] uppercase md:text-[11px] lg:text-[13px]">
              {pack ? `${theme.scenes.length} tiles` : "Framed print"} · {subject}
            </p>
            <p className="shrink-0 text-[12px]/none font-bold text-ink/70 tabular-nums md:text-[14px]/none">{position}<span aria-hidden> / </span><span className="sr-only"> of </span>{count}</p>
          </div>
          <h2 className={`mt-1 font-display text-[clamp(17px,5.6vw,24px)]/[1.15] text-balance md:mt-2.5 md:text-[clamp(28px,3.2vw,40px)]/[1.15]`}>{theme.name}</h2>
          <p className="mt-1.5 text-[13px]/[1.45] font-[550] text-pretty text-[#494640] md:mt-2.5 md:min-h-[2lh] md:text-[17px]/[1.45]">{theme.line}</p>
        </div>
        {examples.length > 1 ? (
          <div role="group" aria-label="Examples" className="mt-4 flex items-center justify-between gap-1 text-[13px] font-bold max-[350px]:mt-2 max-[350px]:capitalize md:mt-5 md:block md:text-sm">
            <span><span className="max-[350px]:hidden">See </span>examples</span>
            <div className="flex max-w-[60vw] shrink-0 gap-1 overflow-x-auto md:mt-1 md:max-w-full md:gap-1.5">
              {examples.map((item, i) => (
                <button key={item.photo} type="button" aria-label={item.label} aria-pressed={example === i} onClick={() => { setReady(); setSelected({ theme: theme.id, index: i }); }} className="group shrink-0 rounded-xl p-1 focus-visible:-outline-offset-2">
                  <Image src={item.photo} alt="" width={40} height={40} className="size-9 rounded-[10px] object-cover outline-offset-1 group-aria-pressed:outline-2 group-aria-pressed:outline-toy-red md:size-10" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-4 flex min-h-11 items-center text-[13px] font-semibold text-ink/70 max-[350px]:mt-2 md:mt-5 md:min-h-[73px] md:text-[14px]">
            {pack ? "Pick your favourite tiles after previewing." : "Try your portrait on different gifts."}
          </p>
        )}
        <Link href={`/portrait/${theme.id}${example ? `?example=${example}` : ""}`} aria-label={`Create ${theme.name}`}
          className="mt-4 flex h-[52px] max-[350px]:mt-2 items-center justify-center rounded-[14px] bg-create-yellow font-display text-[16px]/none shadow-sm hover:bg-create-yellow-hover md:mt-7 lg:text-[17px]">
          Create portrait
        </Link>
      </div>

      {[{ step: -1, label: "Previous portrait", place: "left-2 md:left-4", Icon: ChevronLeft }, { step: 1, label: "Next portrait", place: "right-2 md:right-4", Icon: ChevronRight }].map(({ step, label, place, Icon }) => (
        <button key={step} type="button" aria-label={label} onClick={() => onStep(step)}
          className={`absolute top-[calc(var(--stage)*.48-22px)] grid size-11 place-items-center rounded-full bg-[#ffffffe8] shadow-[0_2px_6px_#14141414] hover:bg-white md:top-[calc(50%-22px)] ${place}`}>
          <Icon size={20} strokeWidth={2.5} aria-hidden />
        </button>
      ))}
    </div>
  );
}

/** Pick your portrait: one theme at a time, and every theme in a window. */
export default function PortraitGallery() {
  const [shelf, setShelf] = useState(PORTRAIT_SHELVES[0]);
  const { themes } = shelf;
  const [index, setIndex] = useState(0);
  const tabs = useDragScroll<HTMLDivElement>();
  const theme = themes[index];

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader back={<BackLink icon fallback="/" />} />
      <div className="mx-auto max-w-[1032px] px-4 pt-3 pb-4">
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-1 gap-y-1">
          <AllPortraits start={shelf.id} label={<><LayoutGrid size={17} className="max-[350px]:hidden" aria-hidden />View all</>}
            className="col-start-2 row-span-2 flex h-11 items-center gap-1.5 rounded-[14px] bg-white px-3 text-[13px] font-bold shadow-[inset_0_0_0_1px_#1414141f] hover:bg-[#fff5dc] md:px-4 md:text-sm" />
          <h1 className={`col-start-1 row-start-1 ${pageTitle}`}>Pick your portrait</h1>
          <p className="text-[12px] font-medium text-ink/70 md:text-sm">Free preview · No sign-up</p>
        </div>

        <section aria-label="Choose a portrait">
          <div ref={tabs} role="group" aria-label="Portrait collections"
            className="-mx-1.5 mt-3 mb-3 flex justify-between overflow-x-auto [scrollbar-width:none] md:mx-0 md:my-4 md:justify-start md:gap-[5px]">
            {PORTRAIT_SHELVES.map((group) => (
              <button key={group.id} type="button" aria-pressed={group.id === shelf.id}
                onClick={() => {
                  if (group.id === shelf.id) return;
                  setShelf(group);
                  setIndex(0);
                }}
                className="h-11 flex-none rounded-[14px] px-[clamp(8px,2.4vw,20px)] max-[350px]:px-[6px] font-display text-[clamp(11px,3.1vw,14px)]/none whitespace-nowrap hover:bg-white aria-pressed:bg-cream-deep aria-pressed:hover:bg-[#fff3d3]">
                {group.title}
              </button>
            ))}
          </div>

          <Spotlight theme={theme} position={index + 1} count={themes.length} onStep={(step) => setIndex((index + step + themes.length) % themes.length)} />
        </section>
      </div>
    </main>
  );
}
