"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useState, type RefObject } from "react";
import { useHoldPage } from "@/components/useHoldPage";
import type { PortraitTheme } from "@/lib/portraits";
import { CLOSE_UP, Framed, ThemeRoom } from "./Wall";
import "@/components/NewDesignPicker.css";
import "@/components/figure/PackPage.css";

const thumb = "[--cm:3.1px] md:[--cm:3.6px]";

function Details({ theme, onCreate }: { theme: PortraitTheme; onCreate: () => void }) {
  const [example, setExample] = useState(0);
  const examples = theme.kind === "single" ? theme.examples ?? [] : [];
  return (
    <div className="md:grid md:grid-cols-[52%_1fr] md:gap-8 md:p-7">
      <ThemeRoom theme={theme} example={example} {...CLOSE_UP} sizes="(max-width: 767px) 100vw, 460px"
        className={`${theme.kind === "pack" ? "h-[min(100vw,36dvh)]" : "h-[min(100vw,46dvh)]"} md:aspect-square md:h-auto md:rounded-[20px]`} />
      <div className="flex flex-col px-5 pt-4 md:px-0 md:py-2">
        <h2 id="theme-title" className="font-display text-[24px]/[1.15] tracking-[-.02em] md:mt-4 md:text-[30px]/[1.15]">{theme.name}</h2>
        <p className="mt-1.5 text-[15px] font-medium text-[#494640] md:text-[17px]">{theme.line}</p>

        {theme.kind === "pack" ? (
          <>
            <p className="mt-3.5 text-[14px] font-bold md:mt-5 md:text-[15px]">One photo becomes {theme.scenes.length} scenes</p>
            <ul className={`mt-2 grid grid-cols-3 gap-x-2 gap-y-2.5 text-center text-[11.5px]/[1.25] font-semibold md:text-[12.5px] ${thumb}`}>
              {theme.scenes.map((scene) => (
                <li key={scene.label} className="grid content-start justify-items-center gap-1.5">
                  <Framed picture={{ scene }} width={20} height={20} frame="black" sizes="80px" />
                  {scene.label}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            {examples.length > 1 && (
              <div role="group" aria-label="Examples" className={`mt-3.5 flex items-center gap-3 md:mt-5 ${thumb}`}>
                {examples.map((picture, i) => (
                  <button key={picture.src} type="button" aria-label={picture.label} aria-pressed={example === i} onClick={() => setExample(i)}
                    className="rounded-[4px] outline-offset-3 aria-pressed:outline-2 aria-pressed:outline-toy-red">
                    <Framed picture={picture} width={picture.wide ? 27 : 17} height={20} frame={picture.wide ? "oak" : "black"} sizes="100px" />
                  </button>
                ))}
              </div>
            )}
            <p className="mt-3.5 text-[14px] font-medium text-[#494640] md:mt-5 md:text-[15px]">
              {theme.id === "side-by-side" ? "One picture of the two of you." : "One pet or person, or up to 6 together in one picture."}
            </p>
          </>
        )}

        {/* On a small phone the scenes run on below, so the button stays in sight. */}
        <div className="sticky bottom-0 -mx-5 mt-2 bg-cream px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] md:static md:mx-0 md:mt-auto md:p-0">
          <Link href={`/portrait/${theme.id}`} className="photo-button" onNavigate={onCreate}>Create</Link>
        </div>
      </div>
    </div>
  );
}

/** A theme up close, in the same window as "New design": from the bottom on phones, in the middle on the web. */
export default function ThemeWindow({ dialog, theme }: {
  dialog: RefObject<HTMLDialogElement | null>;
  theme: PortraitTheme | null;
}) {
  useHoldPage(dialog);
  return (
    <dialog ref={dialog} tabIndex={-1} className="gift-picker outline-none md:w-[920px]" aria-labelledby="theme-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
      {/* Holds no height, so the picture starts at the very top, and stays in reach while the window scrolls. */}
      <div className="sticky top-0 z-10 h-0">
        <button type="button" className="gift-picker-close absolute top-3 right-3 md:top-5 md:right-5" aria-label="Close" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden />
        </button>
      </div>
      {theme && <Details key={theme.id} theme={theme} onCreate={() => dialog.current?.close()} />}
    </dialog>
  );
}
