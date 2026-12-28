import { Maximize2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useHoldPage } from "@/components/useHoldPage";

/** Keep the opener mounted for native focus restoration. Only render large previews when requested. */
export function PortraitDialog({ label, title, className, children, editor }: {
  editor?: boolean; label: ReactNode; title: string; className: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  useHoldPage(ref);

  // The phone's Back gesture should dismiss just this view, leaving the underlying step intact.
  useEffect(() => {
    if (!open) return;
    const dismiss = () => ref.current?.close();
    window.addEventListener("popstate", dismiss);
    return () => window.removeEventListener("popstate", dismiss);
  }, [open]);

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => {
        window.history.pushState({ portraitDialog: titleId }, "");
        setOpen(true);
        if (ref.current) ref.current.returnValue = "";
        ref.current?.showModal();
      }}>{label}</button>
      <dialog ref={ref} aria-labelledby={editor ? undefined : titleId} aria-label={editor ? title : undefined} onClose={(event) => {
          setOpen(false);
          if (event.currentTarget.returnValue !== "saved" && window.history.state?.portraitDialog === titleId) window.history.back();
        }}
        onClick={(event) => { if (event.target === event.currentTarget) ref.current?.close(); }}
        className={`fixed inset-0 m-auto overflow-auto overscroll-contain bg-cream text-left text-ink shadow-xl backdrop:bg-ink/50 backdrop:backdrop-blur-xs ${editor ? "crop-dialog" : "max-h-[94dvh] w-[min(94vw,640px)] rounded-3xl"}`}>
        {editor ? open && children : (
        <div className="p-4 pt-2 sm:p-6 sm:pt-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id={titleId} className="font-display text-lg leading-tight sm:text-2xl">{title}</h2>
            <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="grid size-11 shrink-0 place-items-center rounded-full bg-white shadow-sm hover:bg-cream-deep"><X size={20} aria-hidden /></button>
          </div>
          {open && children}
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
      className="absolute right-2.5 bottom-2.5 flex h-11 items-center gap-1.5 rounded-[14px] bg-white px-3.5 text-[13px] font-bold text-ink shadow-sm hover:bg-cream-deep">
      {children}
    </PortraitDialog>
  );
}
