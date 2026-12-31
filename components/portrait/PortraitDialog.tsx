import { Maximize2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useHoldPage } from "@/components/useHoldPage";
import { useReadyWindow } from "@/components/useReadyWindow";
import { closeOnEscape, closeWindow, openWindow } from "@/lib/giftWindow";
import "@/components/NewDesignPicker.css";
import "./EditPicture.css";

/** Keep the opener mounted for native focus restoration. A picture is loaded shortly after the page, an editor only when it opens. */
export function PortraitDialog({ label, title, className, children, editor }: {
  editor?: boolean; label: ReactNode; title: string; className: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [ready] = useReadyWindow();
  /** Whether the window still has its own step in the browser's history. */
  const step = useRef(false);
  useHoldPage(ref);

  // The phone's Back gesture should dismiss just this view, leaving the underlying step intact.
  useEffect(() => {
    if (!open) return;
    const dismiss = () => {
      step.current = false;
      closeWindow(ref.current);
    };
    window.addEventListener("popstate", dismiss);
    return () => window.removeEventListener("popstate", dismiss);
  }, [open]);

  // Its step in the history goes first, so that it is gone when the window opens again.
  const goBack = () => {
    if (step.current && window.history.state?.portraitDialog === titleId) window.history.back();
    step.current = false;
  };
  const close = () => {
    goBack();
    closeWindow(ref.current);
  };

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => {
        window.history.pushState({ portraitDialog: titleId }, "");
        step.current = true;
        setOpen(true);
        if (ref.current) ref.current.returnValue = "";
        openWindow(ref.current);
      }}>{label}</button>
      <dialog ref={ref} aria-labelledby={editor ? undefined : titleId} aria-label={editor ? title : undefined} onClose={(event) => {
          setOpen(false);
          if (event.currentTarget.returnValue !== "saved") goBack();
        }}
        onCancel={(event) => closeOnEscape(event, close)}
        // Done in an editor. Its own form has saved by now, or has stopped the event.
        onSubmit={(event) => {
          if (event.defaultPrevented) return;
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget || (event.target as Element).closest("[data-close]")) close();
        }}
        className={`gift-window fixed inset-0 m-auto overflow-auto overscroll-contain bg-cream text-left text-ink shadow-xl backdrop:bg-ink/50 ${editor ? "crop-dialog" : "max-h-[94dvh] w-[min(94vw,640px)] rounded-3xl backdrop:backdrop-blur-xs"}`}>
        {editor ? open && children : (
        <div className="p-4 pt-2 sm:p-6 sm:pt-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id={titleId} className="font-display text-lg leading-tight sm:text-2xl">{title}</h2>
            <button type="button" aria-label="Close" data-close className="grid size-11 shrink-0 place-items-center rounded-full bg-white shadow-sm hover:bg-cream-deep"><X size={20} aria-hidden /></button>
          </div>
          {(ready || open) && children}
        </div>
        )}
      </dialog>
    </>
  );
}

export function CloseUp({ title, children, showLabel }: { title: string; children: ReactNode; showLabel?: boolean }) {
  return (
    <PortraitDialog title={title}
      label={<><Maximize2 size={17} aria-hidden /><span className={showLabel ? "" : "max-sm:sr-only"}>Close-up</span></>}
      className="absolute right-3 bottom-3 flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-bold text-ink shadow-sm hover:bg-cream-deep">
      {children}
    </PortraitDialog>
  );
}
