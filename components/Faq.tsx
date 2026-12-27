"use client";

import Reveal from "@/components/home/Reveal";

/** Next.js keeps visited pages alive, so close the questions when the visitor leaves the page. */
const closeOnLeave = (el: HTMLDetailsElement) => () => {
  el.open = false;
};

/**
 * The question list (home page and action figure page): one white card, a thin line between questions. The padding sits
 * on the <summary>, so a click anywhere in a closed item opens it. The arrows are red. The question goes red on hover
 * and stays red while open, with its arrow turned up. Opening one leaves the others as they are.
 * The whole list fades up together.
 */
export default function Faq({ items, still = false }: { items: { q: string; a: string }[]; still?: boolean }) {
  const Wrapper = still ? "div" : Reveal;
  return (
    <Wrapper className="rounded-[18px] bg-white [--reveal-time:600ms]">
      {items.map((f) => (
        <details key={f.q} ref={closeOnLeave} className="group border-b border-ink/8 px-5 last:border-b-0">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-5 font-bold transition-colors duration-200 group-open:pb-2 group-open:text-toy-red hover:text-toy-red motion-reduce:transition-none sm:text-[17px]">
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
              className="my-1 shrink-0 text-toy-red transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <p className="pr-8 pb-[22px] text-sm font-medium leading-relaxed text-pretty text-ink/80 sm:text-[15px]">{f.a}</p>
        </details>
      ))}
    </Wrapper>
  );
}
