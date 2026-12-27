"use client";

import type { ReactNode } from "react";
import { useLinkStatus } from "next/link";
import { LoaderCircle } from "lucide-react";

/**
 * The site's loading pattern for links: the current page stays until the next one is ready, so there are no empty
 * boxes. If that takes longer than usual, the link's icon turns into a small spinner. Use it inside a Link.
 */
export default function LinkProgress({ size = 18, children }: { size?: number; children: ReactNode }) {
  const { pending } = useLinkStatus();
  // The delay keeps a normal, quick visit free of any flicker.
  const fade = pending ? "transition-opacity delay-300 duration-150" : "";
  return (
    <span className="grid place-items-center *:col-start-1 *:row-start-1" aria-hidden>
      <span className={`${fade} ${pending ? "opacity-0" : ""}`}>{children}</span>
      <LoaderCircle size={size} className={`${fade} ${pending ? "animate-spin opacity-100" : "opacity-0"}`} />
    </span>
  );
}
