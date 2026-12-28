"use client";

import { ArrowLeft } from "lucide-react";
import { useGoBack } from "@/lib/useGoBack";

/** Back to where the visitor was. In the top bar it is only the arrow (`icon`). */
export default function BackLink({ fallback, icon }: { fallback: string; icon?: boolean }) {
  const back = useGoBack(fallback);
  return (
    <button type="button" onClick={back} className={icon ? "grid size-11 place-items-center" : "inline-flex min-h-11 items-center gap-1.5 text-[14px] text-ink/70 hover:text-ink"}>
      <ArrowLeft size={icon ? 23 : 15} aria-hidden /> <span className={icon ? "sr-only" : ""}>Back</span>
    </button>
  );
}
