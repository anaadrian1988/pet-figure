import type { ReactNode } from "react";

/** A row to swipe on phones. It holds still while the page fades in, or it blinks in Safari (markArrival in lib/fadeIn.ts). */
export const swipeRow = "overflow-x-auto overscroll-x-contain [scrollbar-width:none] max-md:in-data-arriving:overflow-x-hidden";

/**
 * One line of choices, with its name on the left. `swipe`: more of them than fit on a phone, so the row runs off the screen.
 * `wrap`: on the web they go on lines of three instead.
 */
export function Row({ label, swipe, wrap, children }: { label: string; swipe?: boolean; wrap?: boolean; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex items-center pl-4 md:pl-0">
      <p className="w-[58px] flex-none text-[13.5px] font-semibold text-ink/70 md:w-[66px] md:text-[14px]">{label}</p>
      <div className={`flex min-w-0 flex-1 gap-1.5 pr-4 md:pr-0 ${swipe ? `${swipeRow} p-0.5 -my-0.5` : ""} ${wrap ? "md:grid md:grid-cols-3 md:overflow-visible" : ""}`}>{children}</div>
    </div>
  );
}

export const pill = "rounded-[15px] bg-white font-bold whitespace-nowrap shadow-[inset_0_0_0_1px_#14141417] hover:bg-white-hover aria-pressed:bg-chosen aria-pressed:shadow-none";

export function Pill({ chosen, onChoose, children, className = "px-2" }: { chosen: boolean; onChoose: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" aria-pressed={chosen} onClick={onChoose} className={`${pill} h-(--row) min-w-0 flex-1 text-[13.5px] max-[350px]:text-[12.5px] ${className}`}>{children}</button>
  );
}
