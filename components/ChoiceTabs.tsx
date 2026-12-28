"use client";

import { useState, type ReactNode } from "react";

/** One thing to choose: a gift, a size, a name. `inline`: on the web the choice sits beside its title. */
export type Part = { id: string; title: string; value: string; columns: string; choices: ReactNode; inline?: boolean };

export function Choice({ chosen, onChoose, children, className = "" }: { chosen: boolean; onChoose: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" aria-pressed={chosen} onClick={onChoose}
      className={`flex min-w-0 flex-col items-center justify-center rounded-[18px] font-bold hover:bg-white-hover aria-pressed:bg-chosen md:not-aria-pressed:not-hover:bg-white ${className}`}>
      {children}
    </button>
  );
}

/**
 * What can be chosen for a gift. Phones show one part at a time, under its tab; tablets and the web show them all.
 * The page sets `--row`: on phones every part is as tall as two rows, so nothing moves between tabs.
 */
export default function ChoiceTabs({ parts }: { parts: readonly Part[] }) {
  const [tab, setTab] = useState(parts[0].id);
  const shown = parts.some(({ id }) => id === tab) ? tab : parts[0].id;
  return (
    <>
      <div role="group" aria-label="What to change" className="grid h-[62px] auto-cols-fr grid-flow-col shadow-[inset_0_-1px_0_#1414141f] md:hidden">
        {parts.map(({ id, title, value }) => (
          <button type="button" key={id} aria-pressed={id === shown} onClick={() => setTab(id)}
            className="flex min-w-0 flex-col items-center justify-center aria-pressed:shadow-[inset_0_-3px_0_var(--color-toy-red)]">
            <span className="text-[12.5px]/[1.35] font-semibold text-ink/65">{title}</span>
            <span className="max-w-full truncate px-1 text-[14.5px]/[1.3] font-extrabold whitespace-nowrap max-[350px]:text-[13px]/[1.3]">{value}</span>
          </button>
        ))}
      </div>
      {parts.map(({ id, title, value, columns, choices, inline }) => (
        <div key={id} role="group" aria-label={title} className={`md:mt-5 ${inline ? "md:flex md:items-center md:justify-between" : ""} ${id === shown ? "" : "max-md:hidden"}`}>
          <p className={`flex items-baseline justify-between gap-3 text-[15px] font-extrabold max-md:hidden ${inline ? "" : "mb-2"}`}>
            {title}{!inline && <span className="min-w-0 truncate font-semibold text-ink/65">{value}</span>}
          </p>
          <div className={`grid gap-1.5 max-md:h-[calc(var(--row)*2+6px)] max-md:px-3 max-md:pt-2 max-md:box-content max-[350px]:gap-x-1 max-[350px]:px-2 ${columns}`}>{choices}</div>
        </div>
      ))}
    </>
  );
}
