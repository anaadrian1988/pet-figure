"use client";

import { useRef, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { useDragScroll } from "@/components/figure/packShared";
import { PORTRAIT_SHELVES, type PortraitTheme } from "@/lib/portraits";
import ThemeWindow from "./ThemeWindow";
import { CLOSE_UP, ThemeRoom } from "./Wall";

/** Every Portrait theme, two in a row on phones and four on the web. A theme opens in a window with all its pictures. */
export default function PortraitGallery() {
  const [shelf, setShelf] = useState(PORTRAIT_SHELVES[0]);
  const [open, setOpen] = useState<PortraitTheme | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const tabs = useDragScroll<HTMLDivElement>();

  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />
      <div className="mx-auto max-w-[1032px] px-4 pt-2 pb-12 sm:pt-8">
        <div className="text-center">
          <h1 className="font-display text-[clamp(21px,6.2vw,38px)] leading-tight">
            Pick your <span className="text-toy-red">portrait</span>
          </h1>
          <p className="mt-1.5 text-[13px] font-medium text-ink/75 sm:text-base md:mt-3">Pets, people or everyone together. Your preview is free.</p>
        </div>

        <div ref={tabs} role="group" aria-label="Portrait collections"
          className="-mx-4 mt-1.5 mb-2 flex overflow-x-auto px-3 [scrollbar-width:none] md:mx-0 md:my-[22px] md:justify-center md:gap-[5px]">
          {PORTRAIT_SHELVES.map((group) => (
            <button key={group.id} type="button" aria-pressed={group.id === shelf.id} onClick={() => setShelf(group)}
              className="h-11 flex-none rounded-[14px] px-[clamp(8px,2.4vw,20px)] font-display text-[clamp(11px,3.1vw,14px)]/none whitespace-nowrap hover:bg-white aria-pressed:bg-cream-deep aria-pressed:hover:bg-[#fff3d3]">
              {group.title}
            </button>
          ))}
        </div>

        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-x-5 md:gap-y-8">
          {shelf.themes.map((theme, i) => (
            <li key={theme.id}>
              <button type="button" aria-haspopup="dialog" className="group block w-full text-left"
                onClick={() => {
                  setOpen(theme);
                  dialog.current?.showModal();
                  // Otherwise Safari puts a focus ring around the close button after a tap.
                  dialog.current?.focus();
                }}>
                <span className="relative block">
                  <ThemeRoom theme={theme} {...CLOSE_UP} sizes="(max-width: 767px) 50vw, 250px" eager={i < 4}
                    className="aspect-square rounded-[18px] group-hover:shadow-[0_0_0_2.5px_var(--color-create-yellow)]" />
                  {theme.kind === "pack" && (
                    <span className="absolute right-2 bottom-2 rounded-full bg-white px-2.5 py-1 text-[11px]/[1.3] font-bold shadow-[0_1px_4px_#14141422] md:text-[12px]">{theme.scenes.length} tiles</span>
                  )}
                </span>
                <span className="mt-2 block font-display text-[clamp(12px,3.6vw,16px)]/[1.2]">{theme.name}</span>
                <span className="mt-0.5 block text-[12px] font-medium text-[#54504a] md:text-[14px]">{theme.suits}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <ThemeWindow dialog={dialog} theme={open} />
      <SiteFooter />
    </main>
  );
}
