"use client";

import { useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { useFigureSummaries } from "@/app/my-designs/useFigureSummaries";
import { useHoldPage } from "@/components/useHoldPage";
import { addToCart, type PrintFormat } from "@/lib/cart";
import { figureName } from "@/lib/presets";
import "@/components/NewDesignPicker.css";

/** The visitor's own designs, to add one as a sticker or card. The last choice makes a new one. */
export default function AddDesign({ dialog, format, one }: { dialog: RefObject<HTMLDialogElement | null>; format: PrintFormat; one: string }) {
  const { figures, loading, error, retry } = useFigureSummaries();
  const title = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);
  useHoldPage(dialog);
  const tile = "block w-full rounded-[16px] bg-white p-1.5 pb-2 text-center text-[13px] font-bold shadow-[0_0_0_1px_#24171316] hover:shadow-[0_0_0_2px_var(--color-create-yellow)]";

  return (
    <dialog
      ref={dialog}
      className="gift-picker md:w-[560px]"
      aria-labelledby="add-design-title"
      onToggle={(event) => {
        setOpen(event.newState === "open");
        // Otherwise Safari puts a focus ring around the close button after a tap.
        if (event.newState === "open") title.current?.focus();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between bg-cream px-5 py-4">
        <h2 ref={title} tabIndex={-1} id="add-design-title" className="font-display text-[20px]/[1.2] tracking-[-.02em] outline-none">
          Add a <span className="text-toy-red">{one}</span>
        </h2>
        <button type="button" className="gift-picker-close md:static" aria-label="Close" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden />
        </button>
      </div>
      {loading ? (
        <p role="status" className="px-5 pb-6">Loading your designs…</p>
      ) : error && (
        <p role="alert" className="px-5 pb-4">
          We couldn’t load your designs. <button type="button" className="font-bold underline underline-offset-4" onClick={retry}>Try again</button>
        </p>
      )}
      <ul className="grid grid-cols-3 gap-2.5 px-4 pb-[max(20px,env(safe-area-inset-bottom))] md:grid-cols-4 md:px-5 md:pb-6">
        {open && figures.map((figure) => {
          const name = figureName(figure.petName, figure.preset);
          return (
            <li key={figure.id}>
              <button type="button" className={tile} onClick={() => {
                addToCart({ id: figure.id, format, quantity: 1, name, previewUrl: figure.previewUrl });
                dialog.current?.close();
              }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the same hosted preview file as in My designs */}
                <img src={figure.previewUrl} alt="" className="mb-1.5 aspect-7/9 w-full rounded-[11px] bg-cream object-cover" />
                <span className="block truncate">{name}</span>
              </button>
            </li>
          );
        })}
        <li>
          <Link href="/action-figure" className={`${tile} grid h-full min-h-[130px] content-center justify-items-center gap-1.5`} onNavigate={() => dialog.current?.close()}>
            <Plus size={26} aria-hidden /> New figure
          </Link>
        </li>
      </ul>
    </dialog>
  );
}
