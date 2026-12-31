import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

/** An icon that turns into a small spinner while its button is busy for longer than usual. Another page has LoadingLine. */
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
