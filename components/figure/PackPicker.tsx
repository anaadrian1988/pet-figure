import { useRef } from "react";
import { flushSync } from "react-dom";
import { X } from "lucide-react";
import { onPictureButton } from "@/components/AddPhoto";
import { useHoldPage } from "@/components/useHoldPage";
import { useReadyWindow } from "@/components/useReadyWindow";
import { closeWindow, openWindow } from "@/lib/giftWindow";
import type { PackExamples } from "@/lib/packExamples";
import { PRESETS } from "@/lib/presets";
import CollectorCard, { boxes } from "./CollectorCard";
import "../NewDesignPicker.css";

type Props = {
  current: string;
  examples: PackExamples;
  onChoose: (id: string) => void;
};

/** "Try a different pack" on the picture of the phone upload page. It opens every pack in the same window as "New design" (NewDesignPicker.css). */
export default function PackPicker({ current, examples, onChoose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [ready, setReady] = useReadyWindow();
  // The 24 packs in sight when the window opens with the one on screen in the middle, or the last ones at the end of the list.
  const first = Math.max(0, Math.min(PRESETS.findIndex(({ id }) => id === current) - 11, PRESETS.length - 24));
  useHoldPage(dialog);

  return (
    <div className="md:hidden">
      <button type="button" aria-haspopup="dialog"
        className={onPictureButton}
        onClick={() => {
          flushSync(setReady);
          openWindow(dialog.current);
          // Open at the pack on screen, also when it is far down the list.
          dialog.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "center", behavior: "instant" });
          // Otherwise Safari puts a focus ring around the close button after a tap.
          title.current?.focus();
        }}>
        Try a different pack
      </button>
      <dialog
        ref={dialog}
        className="gift-picker gift-window max-md:h-[72dvh]"
        aria-labelledby="pack-picker-title"
        onCancel={(event) => {
          event.preventDefault();
          closeWindow(event.currentTarget);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeWindow(event.currentTarget);
        }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-cream py-3 pr-4 pl-6 md:justify-center md:pt-6 md:pb-4">
          <h2 ref={title} tabIndex={-1} id="pack-picker-title" className="font-display outline-none text-[23px]/[1.18] tracking-[-.03em] md:text-[29px]/[1.18]">
            Choose a <span className="text-toy-red">pack</span>
          </h2>
          <button type="button" className="gift-picker-close md:top-5 md:right-6" aria-label="Close" onClick={() => closeWindow(dialog.current)}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="pack-grid grid grid-cols-4 gap-x-1.5 gap-y-2 px-4 pt-1 pb-6 md:grid-cols-6 md:gap-x-2.5 md:gap-y-3 md:px-8 md:pb-8 lg:grid-cols-8">
          {ready && PRESETS.map((item, i) => {
            const chosen = item.id === current;
            return (
              <button key={item.id} type="button" aria-pressed={chosen}
                className={`pack-option collector-${boxes[item.id][1]} px-0 text-[min(3.1vw,13px)] md:text-[13px]`}
                onClick={() => {
                  closeWindow(dialog.current);
                  onChoose(item.id);
                }}>
                <span className="pack-thumb"><CollectorCard pack={item} src={examples[item.id]?.box} eager={i >= first && i < first + 24} /></span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </dialog>
    </div>
  );
}
