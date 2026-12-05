"use client";

import { useState } from "react";

/**
 * An invisible button over the footer cat. Hovering (or tapping, on phones) shows a speech bubble
 * on her left. Pass the same position classes and style as the cat image so it covers her exactly.
 */
export default function CatBubble({ className, style }: { className: string; style: React.CSSProperties }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      aria-label="Who built this site?"
      aria-expanded={open}
      onClick={() => setOpen((o) => !o)}
      onBlur={() => setOpen(false)}
      className={`group absolute z-10 w-[195px] cursor-default ${className}`}
      style={style}
    >
      <span
        role="status"
        className={`pointer-events-none absolute bottom-1.5 right-[calc(100%+10px)] w-[min(270px,calc(100vw-235px))] origin-right rounded-[14px] border-[3px] border-ink bg-white px-2.5 py-2 text-left text-xs font-extrabold leading-snug text-ink shadow-[3px_3px_0_#141414] transition duration-150 sm:text-[13px] ${
          open ? "scale-100 opacity-100" : "scale-95 opacity-0 group-hover:scale-100 group-hover:opacity-100"
        }`}
      >
        I helped build this. Mostly by sitting on the keyboard. 🐾
        {/* The bubble's tail, pointing at the cat. */}
        <span className="absolute -right-[11px] bottom-3.5 h-4 w-4 rotate-45 border-r-[3px] border-t-[3px] border-ink bg-white" />
      </span>
    </button>
  );
}
