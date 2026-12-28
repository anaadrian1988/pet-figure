"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { backTo, knowsEarlierPages } from "@/lib/backTo";

/**
 * Closes a page that people open on the side (the cart, My designs, the legal pages) and returns them to where they were.
 * The steps of making a gift have a Back link instead.
 * `plain` is only the X, without the white circle.
 */
export default function ClosePage({ plain, className = "" }: { plain?: boolean; className?: string }) {
  const router = useRouter();

  function close() {
    // Changing a gift belongs to the cart, so the cart doesn't return there.
    if (backTo((page) => page.pathname !== window.location.pathname && !page.searchParams.has("edit"))) return;
    if (!knowsEarlierPages() && window.history.length > 1) return router.back();
    // Beside an offer the legal pages open in their own tab. The browser keeps a tab that it didn't open itself.
    window.close();
    router.push("/");
  }

  return (
    <button type="button" aria-label="Close" onClick={close}
      className={`grid size-11 shrink-0 place-items-center rounded-full hover:bg-cream-deep ${plain ? "" : "bg-white shadow-sm"} ${className}`}>
      <X size={plain ? 23 : 20} aria-hidden />
    </button>
  );
}
