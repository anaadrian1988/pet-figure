"use client";

import { createContext, useContext, useRef } from "react";
import NewDesignPicker from "@/components/NewDesignPicker";
import SiteHeader from "@/components/SiteHeader";
import { openWindow } from "@/lib/giftWindow";

const OpenGifts = createContext(() => {});

/** The homepage around its content: the top bar, the floating "Create a gift" and its window. */
export default function HomeHeader({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => openWindow(dialog.current);

  return (
    <OpenGifts value={open}>
      <SiteHeader onCreateGift={open} />
      {children}
      {/* In its own box: the page stretches its direct children to the full width. */}
      <div><NewDesignPicker dialog={dialog} /></div>
    </OpenGifts>
  );
}

/** "Create a gift" in the page itself. The floating one stays away while a `data-create` button is in sight (SiteHeader). */
export function CreateGiftButton() {
  return (
    <button type="button" aria-haspopup="dialog" data-create onClick={useContext(OpenGifts)}
      className="btn-tint flex h-[58px] w-full items-center justify-center rounded-full bg-toy-red font-display text-[17px] text-white">
      Create a gift
    </button>
  );
}
