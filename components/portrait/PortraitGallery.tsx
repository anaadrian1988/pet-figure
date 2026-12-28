"use client";

import { ChevronLeft, ChevronRight, LayoutGrid, PackageOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { portraitHref, shelfGift } from "@/lib/portraitOptions";
import { Suspense, useState } from "react";
import { useDragScroll, useStrip, useSwipe } from "@/components/figure/packShared";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { PORTRAITS, PORTRAIT_SHELVES, scenesOf, type PortraitTheme } from "@/lib/portraits";
import AllPortraits from "./AllPortraits";
import { CloseUp } from "./PortraitDialog";
import { Framed, ThemeRoom } from "./Wall";
import "@/components/figure/CollectorCard.css";

/** The chosen theme, large: its example on the wall, its name and Create. */
function Spotlight({ theme, gift, onStep }: { gift?: ReturnType<typeof shelfGift>; theme: PortraitTheme; onStep: (step: number) => void }) {
  const [selected, setSelected] = useState({ theme: theme.id, index: 0 });
  const example = selected.theme === theme.id ? selected.index : 0;
  const swipe = useSwipe(onStep);
  const examples = theme.examples ?? [];
  const picture = examples[example];
  const pack = theme.kind === "pack";
  const subject = pack ? (theme.suits === "Pets, people" ? "One pet or person" : theme.suits === "Pets" ? "One pet" : "One person")
    : theme.id === "side-by-side" ? "Person + pet" : "Solo or group";

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-white shadow-[inset_0_0_0_1px_#14141409,0_6px_16px_#47330d0d] [--stage:clamp(174px,100svh-494px,100vw)] md:grid md:grid-cols-[55%_1fr] md:items-center md:[--stage:clamp(354px,100svh-440px,422px)]">
      <div className="relative">
        <div className="cursor-grab touch-pan-y touch-pinch-zoom select-none" {...swipe}>
          <ThemeRoom theme={theme} view="wide" example={example} eager sizes="(max-width: 767px) 175vw, 1040px"
            className={`h-(--stage) [--hang:46%] [&_.room-photo]:w-[20cqmin] ${pack ? "" : "max-md:[--larger:1.9]"}`} />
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
      <div className="relative px-3.5 py-2.5 md:py-4 md:pr-[60px] md:pl-5 lg:pl-9">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-[clamp(9px,2.6vw,10px)] font-extrabold tracking-[.02em] text-[#6a4bb0] uppercase max-md:pr-[98px] md:text-[11px] lg:text-[13px]">
            {pack ? `${theme.scenes.length} tiles` : gift?.name ?? "Framed print"} · {subject}
          </p>
          <h2 className={`mt-0.5 min-h-8 max-md:pr-[98px] font-display text-balance leading-[1.15] md:mt-2.5 md:text-[clamp(28px,3.2vw,40px)] ${theme.short ? "text-[16px]" : "text-[clamp(16px,5.25vw,24px)]"}`}>{theme.name}</h2>
          <p className="mt-1.5 text-[13px]/[1.45] font-[550] text-pretty text-[#494640] md:mt-2.5 md:text-[17px]/[1.45]">{theme.line}</p>
        </div>
        {examples.length > 1 ? (
          <div role="group" aria-label="Examples" className="mt-2 flex items-center justify-between gap-1 text-[13px] max-[350px]:capitalize font-bold md:mt-4 md:block md:text-sm">
            <span><span className="max-[350px]:hidden">See </span>examples</span>
            <div className="flex max-w-[60vw] shrink-0 gap-1 overflow-x-auto md:mt-1 md:max-w-full md:gap-1.5">
              {examples.map((item, i) => (
                <button key={item.photo} type="button" aria-label={item.label} aria-pressed={example === i} onClick={() => setSelected({ theme: theme.id, index: i })} className="group shrink-0 rounded-xl p-1 focus-visible:-outline-offset-2">
                  <Image src={item.photo} alt="" width={40} height={40} className="size-9 rounded-[10px] object-cover outline-offset-1 group-aria-pressed:outline-2 group-aria-pressed:outline-toy-red md:size-10" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-2 flex min-h-11 items-center gap-2 text-[12px] font-semibold md:mt-4 md:min-h-[73px] md:text-[14px]">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream-deep"><PackageOpen size={21} aria-hidden /></span>
            <div>
              <p className="font-bold">Collector series · No. {String(PORTRAITS.indexOf(theme) + 1).padStart(2, "0")}</p>
              <p className="text-ink/70">{pack ? "Pick your favourite tiles after previewing." : "Try your portrait on different gifts."}</p>
            </div>
          </div>
        )}
        <Link href={portraitHref(theme.id, gift?.id, example)} aria-label={`Create ${theme.name}`}
          className="absolute top-2.5 right-3.5 flex h-[46px] items-center justify-center rounded-[14px] bg-create-yellow px-4 font-display text-[14px]/none shadow-sm hover:bg-create-yellow-hover md:static md:mt-[22px] md:h-[52px] md:w-full lg:text-[17px]">
          Create<span className="max-md:hidden">&nbsp;portrait</span>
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

/** Pick your portrait: one theme large, the others in a row under it, and every theme in a window. The same pattern as Pick your action figure. */
export default function PortraitGallery() {
  return <Suspense fallback={<Gallery />}><ShelfGallery /></Suspense>;
}

function ShelfGallery() {
  const gift = shelfGift(useSearchParams().get("gift"));
  return <Gallery key={gift?.id} gift={gift} />;
}

function Gallery({ gift }: { gift?: ReturnType<typeof shelfGift> }) {
  const [shelf, setShelf] = useState(PORTRAIT_SHELVES[0]);
  const themes = shelf.themes.filter((item) => !gift || item.kind === "single");
  const { index, row, select, reset, onKeyDown } = useStrip(themes.length, shelf.id);
  const tabs = useDragScroll<HTMLDivElement>();
  const theme = themes[index];

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />
      <div className="mx-auto max-w-[1032px] px-4 pt-3 pb-10">
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-1 gap-y-1">
          <AllPortraits gift={gift?.id} label={<><LayoutGrid size={17} className="max-[350px]:hidden" aria-hidden />View all</>}
            className="col-start-2 row-span-2 flex h-11 items-center gap-1.5 rounded-[14px] bg-white px-3 text-[13px] font-bold shadow-[inset_0_0_0_1px_#1414141f] hover:bg-[#fff5dc] md:px-4 md:text-sm" />
          <h1 className="font-display col-start-1 row-start-1 text-[clamp(17px,5.25vw,38px)] leading-tight">
            Pick your <span className="text-toy-red">portrait</span>
          </h1>
          <p className="text-[13px] font-medium text-ink/75 sm:text-base">{gift ? `${gift.name} · Free preview` : "Free preview · No sign-up"}</p>
        </div>

        <section aria-label="Choose a portrait" className="pack-picker">
          <div ref={tabs} role="group" aria-label="Portrait collections"
            className="-mx-1.5 my-2 flex justify-between overflow-x-auto [scrollbar-width:none] md:mx-0 md:my-4 md:justify-start md:gap-[5px]">
            {PORTRAIT_SHELVES.map((group) => (
              <button key={group.id} type="button" aria-pressed={group.id === shelf.id}
                onClick={() => {
                  if (group.id === shelf.id) return;
                  setShelf(group);
                  reset();
                }}
                className="h-11 flex-none rounded-[14px] px-[clamp(8px,2.4vw,20px)] max-[350px]:px-[6px] font-display text-[clamp(11px,3.1vw,14px)]/none whitespace-nowrap hover:bg-white aria-pressed:bg-cream-deep aria-pressed:hover:bg-[#fff3d3]">
                {group.title}
              </button>
            ))}
          </div>

          <Spotlight gift={gift} theme={theme} onStep={(step) => select(index + step)} />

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
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
