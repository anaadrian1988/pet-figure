"use client";

import { ImagePlus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PHOTO_TYPES } from "@/lib/photoFile";

/** The hidden file input. The label around it opens the file picker and shows its keyboard focus. */
export function PhotoInput({ onFile, describedBy }: { onFile: (file?: File) => void; describedBy?: string }) {
  return (
    <input type="file" accept={PHOTO_TYPES} className="sr-only" aria-describedby={describedBy}
      onChange={(event) => {
        onFile(event.target.files?.[0]);
        event.target.value = "";
      }} />
  );
}

/** The white button on the picture that opens the other themes. The picture's box places it. */
export const onPictureButton = "absolute right-3 bottom-3 flex h-10 items-center rounded-full bg-white px-4 text-[13.5px] font-bold shadow-sm hover:bg-white-hover md:right-5 md:bottom-5";

/** The white box that takes the photo, the same for every product. `hint` says who should be in it. */
export function PhotoBox({ hint, photo, dragging, onFile }: { hint: string; photo?: string; dragging: boolean; onFile: (file?: File) => void }) {
  return (
    <label data-dragging={dragging}
      className="flex min-h-[122px] cursor-pointer flex-col items-center justify-center rounded-[26px] border-[1.5px] border-dashed border-ink/25 bg-white p-3 hover:border-ink/50 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-toy-blue data-[dragging=true]:border-solid data-[dragging=true]:bg-chosen">
      {photo
        // eslint-disable-next-line @next/next/no-img-element -- the visitor's own photo, only in this tab
        ? <img src={photo} alt="Your selected photo" className="size-12 rounded-[12px] object-cover" />
        : <span className="grid size-11 place-items-center rounded-full bg-chosen"><ImagePlus size={22} aria-hidden /></span>}
      <span className="mt-2 text-[16.5px]/[1.25] font-extrabold">{dragging ? "Drop it here" : photo ? "Choose another photo" : "Add your photo"}</span>
      {/* With a mouse the photo can also be dragged in, and the hint is under the box. */}
      <span className="mt-0.5 text-[13.5px]/[1.35] text-[#494640] md:pointer-fine:hidden">{hint}</span>
      <span className="mt-0.5 hidden text-[13.5px]/[1.35] text-[#494640] md:pointer-fine:block">Choose one, or drop it here</span>
      <PhotoInput onFile={onFile} describedBy="photo-tips" />
    </label>
  );
}

/** Beside every place that takes a photo. */
export function PhotoPromise() {
  return <p>Free preview · No sign-up · <Link href="/privacy" className="-my-2 py-2 underline decoration-[#14141445] underline-offset-4 hover:decoration-current">Privacy</Link></p>;
}

type Props = {
  /** The example. It fills the space it gets. */
  picture: ReactNode;
  /** The way back, above the text on the web. Phones have it in the top bar. */
  back: ReactNode;
  /** The theme's name and line. */
  children: ReactNode;
  /** Who should be in the photo. */
  hint: string;
  /** A photo the visitor added before. */
  photo?: string;
  /** What the button for that photo says. */
  use?: string;
  error: string | null;
  onFile: (file?: File) => void;
  onUse: () => void;
};

/** "Add your photo", the first step of every product. On phones the picture takes the height that is left, so it all fits on one screen. */
export default function AddPhoto({ picture, back, children, hint, photo, use = "Use this photo", error, onFile, onUse }: Props) {
  const [dragging, setDragging] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error) panel.current?.querySelector<HTMLElement>("button, input")?.focus({ preventScroll: true });
  }, [error]);

  return (
    // A photo can be dropped anywhere here: a near miss would make the browser leave the page to open the file.
    <section
      className="mx-auto flex max-w-6xl flex-col text-center max-md:min-h-[calc(100svh-58px)] md:grid md:grid-cols-[1.35fr_minmax(336px,1fr)] md:gap-7 md:px-6 md:pt-2 md:pb-10 lg:gap-13"
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        onFile(event.dataTransfer.files[0]);
      }}
    >
      <div className="relative min-h-[150px] flex-1 overflow-hidden md:h-[clamp(520px,100svh-124px,672px)] md:rounded-[34px]">{picture}</div>
      <div className="relative flex min-w-0 flex-col px-4 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] md:justify-center md:p-0">
        <div className="absolute top-0 left-0 max-md:hidden">{back}</div>
        {children}
        <div ref={panel} className="mx-auto mt-5 w-full md:mt-7 md:max-w-[358px]">
          <PhotoBox hint={hint} photo={photo} dragging={dragging} onFile={onFile} />
          {photo && <button type="button" className="photo-button mt-2.5 rounded-full" onClick={onUse}>{use}</button>}
        </div>
        <div id="photo-tips" className="mt-3 grid gap-1 text-[12.5px] text-[#494640] md:mt-4 md:text-[14px]">
          {error && <p role="alert" className="text-[13px] font-bold text-[#b8141b]">{error}</p>}
          {/* This page has no footer, and visitors hand over a photo here, so Privacy sits under the button. */}
          <PhotoPromise />
          <p className="hidden text-[13px] md:pointer-fine:block">{hint}</p>
        </div>
      </div>
    </section>
  );
}
