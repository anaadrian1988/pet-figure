"use client";

import type { ReactNode } from "react";
import { useLinkStatus } from "next/link";
import { LoaderCircle } from "lucide-react";

/**
 * The site's loading pattern: what is there stays until the next thing is ready, so there are no empty boxes. If that
 * takes longer than usual, the icon turns into a small spinner.
 */
export function Waiting({ busy, size = 18, children }: { busy: boolean; size?: number; children: ReactNode }) {
  // The delay keeps a normal, quick visit free of any flicker.
  const fade = busy ? "transition-opacity delay-300 duration-150" : "";
  return (
    <span className="grid place-items-center *:col-start-1 *:row-start-1" aria-hidden>
      <span className={`${fade} ${busy ? "opacity-0" : ""}`}>{children}</span>
      <LoaderCircle size={size} className={`${fade} ${busy ? "animate-spin opacity-100" : "opacity-0"}`} />
    </span>
  );
}

/** For links to another page. Use it inside a Link. */
export default function LinkProgress({ size, children }: { size?: number; children: ReactNode }) {
  return <Waiting busy={useLinkStatus().pending} size={size}>{children}</Waiting>;
}
