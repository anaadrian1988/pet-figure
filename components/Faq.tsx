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
 * `box` makes it a separate white box from tablets up.
 */
function Item({ q, a, box }: Question & { box: boolean }) {
  return (
    <details
      ref={closeOnLeave}
      className={`group border-b border-ink/8 px-5 last-of-type:border-b-0 sm:px-8 ${box ? "md:rounded-[18px] md:border-b-0 md:bg-white md:px-6 md:ring-1 md:ring-ink/10 lg:px-7" : ""}`}
    >
      <summary
        className={`flex cursor-pointer list-none items-center justify-between gap-3 py-[22px] font-bold transition-colors duration-200 group-open:pb-2 sm:py-7 sm:group-open:pb-2.5 hover:text-toy-red motion-reduce:transition-none sm:text-[17px] ${box ? "lg:text-lg" : ""}`}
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
        className={`pr-8 pb-6 text-sm font-medium leading-relaxed text-pretty text-ink/80 sm:pb-[30px] sm:text-[15px] ${box ? "lg:text-base" : ""}`}
      >
        {a}
      </p>
    </details>
  );
}

/**
 * The question list (home page and action figure page): one white card, a thin line around it and between questions.
 * With `columns` (home page), a link to Support comes last, and from tablets up it becomes two columns of separate
 * boxes, read down the left one first. The whole list fades up together.
 */
export default function Faq({ items, still = false, columns = false }: { items: Question[]; still?: boolean; columns?: boolean }) {
  const Wrapper = still ? "div" : Reveal;
  const card = "rounded-[18px] bg-white ring-1 ring-ink/10 [--reveal-time:600ms]";

  if (!columns) {
    return (
      <Wrapper className={card}>
        {items.map((f) => (
          <Item key={f.q} {...f} box={false} />
        ))}
      </Wrapper>
    );
  }

  const half = Math.ceil(items.length / 2);
  return (
    <Wrapper className={`${card} md:grid md:grid-cols-2 md:items-start md:gap-4 md:rounded-none md:bg-transparent md:ring-0`}>
      <div className="border-b border-ink/8 md:grid md:gap-4 md:border-b-0">
        {items.slice(0, half).map((f) => (
          <Item key={f.q} {...f} box />
        ))}
      </div>
      <div className="md:grid md:gap-4">
        {items.slice(half).map((f) => (
          <Item key={f.q} {...f} box />
        ))}
        <Link
          href="/contact"
          className="group flex items-center gap-3.5 border-t border-ink/8 px-5 py-[18px] transition-colors duration-200 hover:bg-white motion-reduce:transition-none sm:px-8 md:gap-2.5 md:rounded-[18px] md:border-t-0 md:px-6 md:py-[21px] md:ring-1 md:ring-ink/10 lg:gap-3.5 lg:px-7"
        >
          <span className="grid size-[42px] shrink-0 place-items-center rounded-full bg-cream-deep">
            <Mail size={20} aria-hidden />
          </span>
          <span className="text-base/[1.25] font-bold sm:text-[17px]/[1.25] lg:text-lg/[1.25]">
            Got a different question?
            <span className="block text-sm/[1.3] sm:text-[15px]/[1.3] font-medium text-ink/80">We&apos;re happy to help</span>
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
