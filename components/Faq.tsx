"use client";

import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import Reveal from "@/components/home/Reveal";

/** Next.js keeps visited pages alive, so close the questions when the visitor leaves the page. */
const closeOnLeave = (el: HTMLDetailsElement) => () => {
  el.open = false;
};

type Question = { q: string; a: string };

/**
 * One question. The padding sits on the <summary>, so a click anywhere in a closed item opens it. The question goes red
 * on hover only; an open one is black, with its arrow turned up. Opening one leaves the others as they are.
 * `plain` leaves out the side padding of the white card, on the homepage.
 */
function Item({ q, a, plain }: Question & { plain: boolean }) {
  return (
    <details
      ref={closeOnLeave}
      className={`group ${plain ? "border-b border-cream-line" : "border-b border-ink/8 px-5 last-of-type:border-b-0 sm:px-8"}`}
    >
      <summary
        className={`flex cursor-pointer list-none items-center justify-between gap-3 font-bold transition-colors duration-200 hover:text-toy-red motion-reduce:transition-none ${plain ? "py-4 group-open:pb-1.5 md:text-[17px]" : "py-[22px] group-open:pb-2 sm:py-7 sm:text-[17px] sm:group-open:pb-2.5"}`}
      >
        {q}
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
          className="my-1 shrink-0 text-ink transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <p
        className={`text-sm font-medium leading-relaxed text-pretty ${plain ? "pr-8 pb-[18px] text-ink/75 md:text-[15px]" : "pr-8 pb-6 text-ink/80 sm:pb-[30px] sm:text-[15px]"}`}
      >
        {a}
      </p>
    </details>
  );
}

/**
 * The question list. On the action figure page: one white card, with a thin line around it and between questions.
 * With `columns` (home page): no card, only thin lines, in two columns from tablets up, read down the left one first, with a
 * link to Support at the end. The whole list fades up together.
 */
export default function Faq({ items, still = false, columns = false }: { items: Question[]; still?: boolean; columns?: boolean }) {
  const Wrapper = still ? "div" : Reveal;

  if (!columns) {
    return (
      <Wrapper className="rounded-[18px] bg-white ring-1 ring-ink/10 [--reveal-time:600ms]">
        {items.map((f) => (
          <Item key={f.q} {...f} plain={false} />
        ))}
      </Wrapper>
    );
  }

  // The link counts as one more.
  const half = Math.ceil((items.length + 1) / 2);
  return (
    <Wrapper className="border-t border-cream-line [--reveal-time:600ms] md:grid md:grid-cols-2 md:items-start md:gap-x-12 md:border-t-0">
      <div className="border-cream-line md:border-t">
        {items.slice(0, half).map((f) => (
          <Item key={f.q} {...f} plain />
        ))}
      </div>
      <div className="border-cream-line md:border-t">
        {items.slice(half).map((f) => (
          <Item key={f.q} {...f} plain />
        ))}
        <Link href="/contact" className="group flex items-center gap-3.5 py-4">
          <span className="grid size-[42px] shrink-0 place-items-center rounded-full bg-cream-deep">
            <Mail size={20} aria-hidden />
          </span>
          <span className="text-base/[1.3] font-bold">
            Got a different question?
            <span className="block text-sm/[1.3] font-medium text-ink/75">We&apos;re happy to help</span>
          </span>
          <ArrowRight
            size={20}
            aria-hidden
            className="ml-auto shrink-0 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
          />
        </Link>
      </div>
    </Wrapper>
  );
}
