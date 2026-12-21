"use client";

import { useRef } from "react";
import NewDesignPicker from "@/components/NewDesignPicker";
import SiteHeader from "@/components/SiteHeader";

export default function HomeHeader() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <SiteHeader onCreateGift={() => dialog.current?.showModal()} />
      <NewDesignPicker dialog={dialog} />
    </>
  );
}
