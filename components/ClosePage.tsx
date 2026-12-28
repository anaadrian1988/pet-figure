"use client";

import { X } from "lucide-react";
import { useGoBack } from "@/lib/useGoBack";

/**
 * Closes a page that people open on the side (the cart, My designs, the legal pages) and returns them to where they were.
 * The steps of making a gift have a Back link instead.
 * `plain` is only the X, without the white circle.
 */
export default function ClosePage({ plain, className = "" }: { plain?: boolean; className?: string }) {
  const close = useGoBack("/");
  return (
    <button type="button" aria-label="Close" onClick={close}
      className={`grid size-11 shrink-0 place-items-center rounded-full hover:bg-cream-deep ${plain ? "" : "bg-white shadow-sm"} ${className}`}>
      <X size={plain ? 23 : 20} aria-hidden />
    </button>
  );
}
