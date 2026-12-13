"use client";

import Reveal from "@/components/home/Reveal";

/** Next.js keeps visited pages alive, so close the questions when the visitor leaves the page. */
const closeOnLeave = (el: HTMLDetailsElement) => () => {
  el.open = false;
};

/**
 * The question list (home page and action figure page). The padding sits on the <summary>, so a click anywhere
 * in a closed item opens it. The question and its arrow go orange on hover. Open items stay white: the arrow
 * turns up, a hairline in the same orange replaces the outline (drawn as an outline, so the text doesn't shift) and there is a faint shadow.
 * The whole list fades up together.
 */
export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Reveal className="space-y-3">
      {items.map((f) => (
        <details key={f.q} ref={closeOnLeave} className="group rounded-2xl border border-ink/12 bg-white transition duration-200 open:border-transparent open:outline-[0.5px] open:-outline-offset-[0.5px] open:outline-cat-orange open:shadow-[0_2px_8px_rgba(90,60,10,0.08)] motion-reduce:transition-none">
          <summary className="group/q flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-4 font-bold transition-colors duration-200 hover:text-cat-orange group-open:pb-2.5 sm:px-6 sm:text-[17px]">
            {f.q}
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="my-1 shrink-0 text-ink/55 transition duration-200 group-open:rotate-180 group-hover/q:text-cat-orange motion-reduce:transition-none"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <p className="px-4 pb-4 text-sm font-medium leading-relaxed text-ink/80 sm:px-6 sm:text-[15px]">{f.a}</p>
        </details>
      ))}
    </Reveal>
  );
}
