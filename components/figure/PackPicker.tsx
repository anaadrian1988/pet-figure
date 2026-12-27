import { useRef, useState } from "react";
import { X } from "lucide-react";
import { useHoldPage } from "@/components/useHoldPage";
import type { PackExamples } from "@/lib/packExamples";
import { PRESETS } from "@/lib/presets";
import CollectorCard, { boxes } from "./CollectorCard";
import "../NewDesignPicker.css";

/** Open at the pack on screen, also when it is far down the list. */
const showChosen = (element: HTMLElement | null) => element?.scrollIntoView({ block: "center", behavior: "instant" });

type Props = {
  current: string;
  examples: PackExamples;
  onChoose: (id: string) => void;
};

/**
 * "Try a different pack" on the phone upload page, held at the bottom of the screen; longer content fades out behind it.
 * It is fixed, not sticky: Safari moves a sticky one late when its toolbar comes and goes.
 * It opens every pack in the same window as "New design" (NewDesignPicker.css), from the bottom.
 */
export default function PackPicker({ current, examples, onChoose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  // The packs are drawn only while the window is open, so they add nothing to the page before that.
  const [open, setOpen] = useState(false);
  useHoldPage(dialog);

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 bg-cream pb-[env(safe-area-inset-bottom)] text-center before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-5 before:bg-linear-to-t before:from-cream before:to-transparent md:hidden">
      <button type="button" aria-haspopup="dialog"
        className="h-11 px-4 text-sm font-bold underline underline-offset-4"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
          // Otherwise Safari puts a focus ring around the close button after a tap.
          title.current?.focus();
        }}>
        Try a different pack
      </button>
      <dialog
        ref={dialog}
        className="gift-picker max-md:h-[72dvh]"
        aria-labelledby="pack-picker-title"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-cream py-3 pr-4 pl-6 md:justify-center md:pt-6 md:pb-4">
          <h2 ref={title} tabIndex={-1} id="pack-picker-title" className="font-display outline-none text-[23px]/[1.18] tracking-[-.03em] md:text-[29px]/[1.18]">
            Choose a <span className="text-toy-red">pack</span>
          </h2>
          <button type="button" className="gift-picker-close md:top-5 md:right-6" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="pack-grid grid grid-cols-4 gap-x-1.5 gap-y-2 px-4 pt-1 pb-6 md:grid-cols-6 md:gap-x-2.5 md:gap-y-3 md:px-8 md:pb-8 lg:grid-cols-8">
          {open && PRESETS.map((item) => {
            const chosen = item.id === current;
            return (
              <button key={item.id} type="button" aria-pressed={chosen} ref={chosen ? showChosen : undefined}
                className={`pack-option collector-${boxes[item.id][1]} px-0 text-[min(3.1vw,13px)] md:text-[13px]`}
                onClick={() => {
                  dialog.current?.close();
                  onChoose(item.id);
                }}>
                <span className="pack-thumb"><CollectorCard pack={item} src={examples[item.id]?.box} /></span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </dialog>
    </div>
  );
}
