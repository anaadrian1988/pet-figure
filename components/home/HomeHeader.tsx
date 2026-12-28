"use client";

import { useRef } from "react";
import NewDesignPicker from "@/components/NewDesignPicker";
import SiteHeader from "@/components/SiteHeader";

/** The top bar, the floating "Create a gift" and its window, with the page's first screen between them. */
export default function HomeHeader({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <SiteHeader onCreateGift={() => dialog.current?.showModal()} />
      {children}
      {/* In its own box: the page stretches its direct children to the full width. */}
      <div><NewDesignPicker dialog={dialog} /></div>
    </>
  );
}
