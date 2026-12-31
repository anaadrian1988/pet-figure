"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useHoldPage } from "@/components/useHoldPage";
import { closeOnEscape, closeWindow, openWindow } from "@/lib/giftWindow";
import { LEGAL_PAGES, type LegalPath } from "@/lib/legal";
import { clickedLegalPage } from "./clickedLegalPage";
import LegalTexts from "./LegalTexts";
import "./LegalWindow.css";

/**
 * Every link to a legal text opens it here, on top of the page. The page and the cart stay as they are underneath, so
 * closing only uncovers them. The texts come with the site, a few KB, so there is nothing to wait for. An open text has
 * its own step in the browser's history, marked `legal`, so Back closes it too.
 */
export default function LegalWindow({ retentionDays }: { retentionDays: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState<LegalPath | null>(null);
  useHoldPage(dialog);

  useEffect(() => {
    const show = (href: LegalPath) => {
      setText(href);
      openWindow(dialog.current);
      dialog.current?.scrollTo(0, 0);
    };
    // Before the page sees the click, so its link doesn't go anywhere.
    const onClick = (event: MouseEvent) => {
      const page = clickedLegalPage(event);
      // The page of these texts has them already (LegalPage).
      if (!page || LEGAL_PAGES.some(({ href }) => href === location.pathname)) return;
      event.preventDefault();
      const step = { cart: window.history.state?.cart, legal: page.href };
      window.history[dialog.current?.open ? "replaceState" : "pushState"](step, "");
      show(page.href);
    };
    const followHistory = () => {
      const href = window.history.state?.legal;
      if (href) show(href);
      else closeWindow(dialog.current);
    };

    if (window.history.state?.legal) followHistory(); // the page was refreshed with a text open
    window.addEventListener("click", onClick, true);
    window.addEventListener("popstate", followHistory);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", followHistory);
    };
  }, []);

  // Its step in the history goes first, so that it is gone when a text opens again.
  const close = () => {
    if (window.history.state?.legal) window.history.back();
    closeWindow(dialog.current);
  };

  return (
    <dialog ref={dialog} className="legal-window" aria-label="Help and legal" onCancel={(event) => closeOnEscape(event, close)}>
      {text && (
        <LegalTexts open={text} retentionDays={retentionDays} close={(
          <button type="button" aria-label="Close" onClick={close}
            className="-mr-2.5 grid size-11 shrink-0 place-items-center rounded-full hover:bg-cream-deep">
            <X size={23} aria-hidden />
          </button>
        )} />
      )}
    </dialog>
  );
}
