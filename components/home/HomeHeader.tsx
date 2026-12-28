"use client";

import { createContext, useContext, useRef } from "react";
import NewDesignPicker from "@/components/NewDesignPicker";
import SiteHeader from "@/components/SiteHeader";

const OpenGifts = createContext(() => {});

/** Opens the window with the three gifts, like the button at the bottom of the screen on phones. */
export function CreateGift({ className }: { className: string }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={useContext(OpenGifts)} className={className}>
      Create a gift
    </button>
  );
}

/** The top bar and the "Create a gift" window, with the page's first screen between them. */
export default function HomeHeader({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => dialog.current?.showModal();

  return (
    <OpenGifts value={open}>
      <SiteHeader onCreateGift={open} />
      {children}
      {/* In its own box: the page stretches its direct children to the full width. */}
      <div><NewDesignPicker dialog={dialog} /></div>
    </OpenGifts>
  );
}
