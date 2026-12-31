import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useHoldPage } from "@/components/useHoldPage";
import { useReadyWindow } from "@/components/useReadyWindow";
import { closeWindow, openWindow } from "@/lib/giftWindow";
import { PORTRAIT_GROUPS, type PortraitTheme } from "@/lib/portraits";
import { ThemeRoom } from "./Wall";
import "@/components/NewDesignPicker.css";

const THEMES = PORTRAIT_GROUPS.flatMap(({ id, themes }) => themes.map((theme) => ({ theme, group: id })));

const card = "group flex h-full flex-col rounded-[18px]";

function Theme({ theme, action, eager }: { theme: PortraitTheme; action: string; eager: boolean }) {
  return (
    <>
      <span className="block w-full overflow-hidden rounded-[18px] outline-offset-2 group-aria-[current]:outline-2 group-aria-[current]:outline-toy-red group-aria-pressed:outline-2 group-aria-pressed:outline-toy-red">
        <ThemeRoom theme={theme} view="tall" sizes="(max-width: 767px) 50vw, 250px" eager={eager}
          className="aspect-[3/4] transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]" />
      </span>
      <span className="mt-2 font-display text-[clamp(12px,3.6vw,16px)]/[1.2]">{theme.name}</span>
      <span className="mt-0.5 mb-2 text-[12px]/[1.35] font-medium text-[#54504a] md:text-[14px]">{theme.suits}</span>
      <span className="mt-auto self-start rounded-[10px] bg-create-yellow px-4 py-2 font-display text-[12px]/[1.2] group-hover:bg-create-yellow-hover md:text-[13px]/[1.2]">{action}</span>
    </>
  );
}

/**
 * A button that opens every theme in the same window as "New design", two in a row on phones and three on the web.
 * Each one goes straight to its page. `current` is the theme the visitor is on, `start` the kind to open at.
 * With `onPick` a theme is chosen for the gift being made instead, which takes one picture, so packs are left out.
 */
export default function AllPortraits({ label, className, current, start, onPick }: {
  label: ReactNode; className: string; current?: string; start?: string; onPick?: (theme: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useReadyWindow();
  // The themes in sight when the window opens: around the one on screen, or the first ones of the kind.
  const themes = onPick ? THEMES.filter(({ theme }) => theme.kind === "single") : THEMES;
  const at = Math.max(0, themes.findIndex(({ theme, group }) => (current ? theme.id === current : group === start)));
  const first = Math.max(0, Math.min(at - 5, themes.length - 14));
  const inSight = new Set(themes.slice(first, first + 14).map(({ theme }) => theme.id));
  // The window has its own place in the browser's history, so the phone's Back closes it instead of leaving the page.
  const inHistory = useRef(false);
  useHoldPage(dialog);

  useEffect(() => {
    const onBack = () => {
      if (!inHistory.current) return;
      inHistory.current = false;
      closeWindow(dialog.current);
    };
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  // Its step in the history goes first, so that it is gone when the window opens again.
  const close = () => {
    if (inHistory.current) window.history.back();
    inHistory.current = false;
    closeWindow(dialog.current);
  };

  return (
    <>
      <button type="button" aria-haspopup="dialog"
        className={className}
        onClick={() => {
          flushSync(setReady);
          window.history.pushState(null, "");
          inHistory.current = true;
          openWindow(dialog.current);
          // Open at the theme on screen, also when it is far down the list, or at the kind on screen. Otherwise at the top.
          const chosen = list.current?.querySelector("[aria-current], [aria-pressed=true]");
          const kind = list.current?.querySelector("[data-start]");
          if (chosen) chosen.scrollIntoView({ block: "center", behavior: "instant" });
          else if (kind) kind.scrollIntoView({ block: "start", behavior: "instant" });
          else list.current?.scrollTo({ top: 0, behavior: "instant" });
          // Otherwise Safari puts a focus ring around the close button after a tap.
          title.current?.focus();
        }}>
        {label}
      </button>
      <dialog ref={dialog} className="gift-picker gift-window open:flex flex-col overflow-hidden text-left max-md:h-[88dvh]" aria-labelledby="all-portraits-title"
        onClose={() => {
          if (inHistory.current) window.history.back();
          inHistory.current = false;
        }}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}>
        <div className="relative flex flex-none items-center justify-between bg-cream py-3 pr-4 pl-5 md:justify-center md:pt-6 md:pb-4">
          <h2 ref={title} tabIndex={-1} id="all-portraits-title" className="font-display text-[23px]/[1.18] tracking-[-.03em] outline-none md:text-[29px]/[1.18]">
            All <span className="text-toy-red">{onPick ? "styles" : "portraits"}</span>
          </h2>
          <button type="button" className="gift-picker-close md:top-5 md:right-6" aria-label="Close" onClick={close}>
            <X size={20} aria-hidden />
          </button>
        </div>
        {/* Only the list scrolls, with a thin bar inside the window. */}
        <div ref={list} data-scrolls className="overflow-y-auto overscroll-contain px-4 pb-8 [scrollbar-width:thin] md:px-8">
          {ready && PORTRAIT_GROUPS.map((group) => (
            <section key={group.id} data-start={group.id === start || undefined} aria-labelledby={`all-${group.id}`} className="not-first:mt-8">
              <h3 id={`all-${group.id}`} className="mb-2.5 text-[15px] font-bold md:text-[17px]">{group.title}</h3>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 md:gap-x-5 md:gap-y-7">
                {group.themes.map((theme) => onPick ? theme.kind === "single" && (
                  <li key={theme.id}>
                    <button type="button" aria-pressed={theme.id === current} className={`${card} w-full text-left`}
                      onClick={() => {
                        onPick(theme.id);
                        close();
                      }}><Theme theme={theme} action="Choose" eager={inSight.has(theme.id)} /></button>
                  </li>
                ) : (
                  <li key={theme.id}>
                    {/* It takes the window's place in the history, so Back returns to this page. */}
                    <Link href={`/portrait/${theme.id}`} replace aria-current={theme.id === current || undefined}
                      onNavigate={() => {
                        inHistory.current = false;
                        closeWindow(dialog.current);
                      }}
                      className={card}>
                      <Theme theme={theme} action="Create" eager={inSight.has(theme.id)} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </dialog>
    </>
  );
}
