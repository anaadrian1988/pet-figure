"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useDragScroll, useStrip, useSwipe } from "@/components/figure/packShared";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { PORTRAIT_SHELVES, type PortraitTheme } from "@/lib/portraits";
import AllPortraits from "./AllPortraits";
import { ThemeRoom } from "./Wall";
import "@/components/figure/CollectorCard.css";

/** The chosen theme, large: its example on the wall, its name and Create. */
function Spotlight({ theme, onStep }: { theme: PortraitTheme; onStep: (step: number) => void }) {
  const [example, setExample] = useState(0);
  const swipe = useSwipe(onStep);
  const examples = theme.kind === "single" ? theme.examples ?? [] : [];
  const stage = "h-[clamp(200px,100svh-480px,100vw)] md:h-[clamp(340px,34vw,420px)]";

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-white shadow-[inset_0_0_0_1px_#14141409,0_6px_16px_#47330d0d] md:grid md:grid-cols-[58%_1fr] md:items-center">
      <div className="relative">
        <div className="cursor-grab touch-pan-y touch-pinch-zoom select-none" {...swipe}>
          <ThemeRoom theme={theme} view="wide" example={example} eager sizes="(max-width: 767px) 175vw, 1040px" className={stage} />
        </div>
        {examples.length > 1 && (
          <div role="group" aria-label="Examples" className="absolute right-3 bottom-3 flex rounded-[14px] bg-[#ffffffe8] p-0.5 md:right-4 md:bottom-4">
            {examples.map((picture, i) => (
              <button key={picture.src} type="button" aria-label={picture.label} aria-pressed={example === i} onClick={() => setExample(i)} className="group p-1">
                <Image src={picture.photo} alt="" width={36} height={36} className="size-9 rounded-[10px] object-cover outline-offset-1 group-aria-pressed:outline-2 group-aria-pressed:outline-toy-red" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative px-3.5 pt-2.5 pb-3 md:py-0 md:pr-[60px] md:pl-9">
        {/* One height for every name on phones, so the row below stays put. The longest name takes the line's place. */}
        <div aria-live="polite" aria-atomic="true" className="max-md:h-[calc(41px+var(--name)*1.2)] [--name:clamp(14px,calc(9.4vw-16.5px),26px)]">
          <p className="text-[10px] font-extrabold tracking-[.09em] text-[#6a4bb0] uppercase md:text-[13px]">
            {theme.kind === "pack" ? <>Wall tiles &nbsp;/&nbsp; {theme.scenes.length} scenes</> : <>Framed print &nbsp;/&nbsp; 1 picture</>}
          </p>
          <h2 className={`mt-0.5 pr-[106px] font-display text-(length:--name) text-balance ${theme.short ? "leading-[1.1]" : "leading-[1.2]"} md:mt-2.5 md:pr-0 md:text-[clamp(28px,3.2vw,40px)]/[1.15]`}>{theme.name}</h2>
          <p className={`mt-1 text-[14px]/[1.45] font-[550] text-pretty text-[#494640] max-md:truncate ${theme.short ? "max-md:hidden" : ""} md:mt-2.5 md:min-h-[2lh] md:text-[17px]/[1.45]`}>{theme.line}</p>
        </div>
        {/* On phones it sits beside the name, just under the picture. */}
        <Link href={`/portrait/${theme.id}`} aria-label={`Create ${theme.name}`}
          className="absolute top-2.5 right-3.5 flex h-[46px] items-center justify-center rounded-[14px] bg-create-yellow px-[18px] font-display text-[14px]/none shadow-[0_2px_4px_#6c461215] hover:bg-create-yellow-hover md:static md:mt-[22px] md:inline-flex md:h-[52px] md:px-[34px] md:text-[17px]/none md:shadow-[0_2px_6px_#6c461219]">
          Create
        </Link>
      </div>

      {[{ step: -1, label: "Previous portrait", place: "left-2 md:left-4", Icon: ChevronLeft }, { step: 1, label: "Next portrait", place: "right-2 md:right-4", Icon: ChevronRight }].map(({ step, label, place, Icon }) => (
        <button key={step} type="button" aria-label={label} onClick={() => onStep(step)}
          className={`absolute top-[calc(clamp(200px,100svh-480px,100vw)*.42-22px)] grid size-11 place-items-center rounded-full bg-[#ffffffe8] shadow-[0_2px_6px_#14141414] hover:bg-white md:top-[calc(50%-22px)] ${place}`}>
          <Icon size={20} strokeWidth={2.5} aria-hidden />
        </button>
      ))}
    </div>
  );
}

/** Pick your portrait: one theme large, the others in a row under it, and every theme in a window. The same pattern as Pick your action figure. */
export default function PortraitGallery() {
  const [shelf, setShelf] = useState(PORTRAIT_SHELVES[0]);
  const { themes } = shelf;
  const { index, row, select, reset, onKeyDown } = useStrip(themes.length, shelf.id);
  const tabs = useDragScroll<HTMLDivElement>();
  const theme = themes[index];

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />
      <div className="mx-auto max-w-[1032px] px-4 pt-2 pb-10 sm:pt-8">
        <div className="text-center">
          <h1 className="font-display text-[clamp(21px,6.2vw,38px)] leading-tight">
            Pick your <span className="text-toy-red">portrait</span>
          </h1>
          <p className="mt-1.5 text-[13px] font-medium text-ink/75 sm:text-base md:mt-3">Pets, people or everyone together. Your preview is free.</p>
        </div>

        <section aria-label="Choose a portrait" className="pack-picker">
          <div ref={tabs} role="group" aria-label="Portrait collections"
            className="-mx-4 mt-1.5 mb-2 flex overflow-x-auto px-3 [scrollbar-width:none] md:mx-0 md:my-[22px] md:justify-center md:gap-[5px]">
            {PORTRAIT_SHELVES.map((group) => (
              <button key={group.id} type="button" aria-pressed={group.id === shelf.id}
                onClick={() => {
                  if (group.id === shelf.id) return;
                  setShelf(group);
                  reset();
                }}
                className="h-11 flex-none rounded-[14px] px-[clamp(8px,2.4vw,20px)] font-display text-[clamp(11px,3.1vw,14px)]/none whitespace-nowrap hover:bg-white aria-pressed:bg-cream-deep aria-pressed:hover:bg-[#fff3d3]">
                {group.title}
              </button>
            ))}
          </div>

          <Spotlight key={theme.id} theme={theme} onStep={(step) => select(index + step)} />

          <div className="pack-rail">
            <div ref={row} role="radiogroup" aria-label={`${shelf.title} portraits`} className="pack-strip" onKeyDown={onKeyDown}>
              {themes.map((item, i) => (
                <button key={item.id} type="button" role="radio" aria-checked={index === i} tabIndex={index === i ? 0 : -1}
                  className="pack-option" onClick={() => select(i)}>
                  <span className="pack-thumb overflow-hidden">
                    <ThemeRoom theme={item} view="thumb" sizes="(max-width: 767px) 55vw, 280px" className="size-full" />
                  </span>
                  <span>{item.short ?? item.name}</span>
                </button>
              ))}
            </div>
          </div>
          <AllPortraits label="View all"
            className="mx-auto mt-2 flex h-11 items-center rounded-[14px] bg-white px-6 text-[14px] font-bold shadow-[inset_0_0_0_1px_#1414141f] hover:bg-[#fff5dc] md:mt-6" />
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
