"use client";

import type { ReactNode } from "react";
import { LEGAL, LEGAL_PAGES, type LegalPath } from "@/lib/legal";
import Contact from "./Contact";
import Privacy from "./Privacy";
import Refunds from "./Refunds";
import Terms from "./Terms";

/**
 * The legal texts as tabs, with the X that closes them: over the page the visitor is on (LegalWindow), or as a page of
 * their own (LegalPage). All four are here, so a tab shows at once. Whoever shows this follows the links.
 */
export default function LegalTexts({ open, retentionDays, close }: { open: LegalPath; retentionDays: number; close: ReactNode }) {
  const texts: Record<LegalPath, ReactNode> = {
    "/terms": <Terms />,
    "/privacy": <Privacy retentionDays={retentionDays} />,
    "/refunds": <Refunds />,
    "/contact": <Contact />,
  };
  return (
    <article className="mx-auto w-full max-w-2xl px-4 pt-2 pb-6 max-[360px]:pb-20 in-[dialog]:pt-0 text-[15px] leading-relaxed [&_:is(p,li)_a]:underline [&_a]:underline-offset-4 [&_h1]:font-display [&_h1]:text-[20px] md:[&_h1]:text-[22px] [&_h1]:leading-tight [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-[17px] [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      <div className="mb-5 flex items-center gap-1 in-[dialog]:sticky in-[dialog]:top-0 in-[dialog]:bg-cream in-[dialog]:pt-2 md:in-[dialog]:pt-6">
        <nav aria-label="Help and legal" data-tabs className="grid h-[50px] flex-1 grid-cols-4 shadow-[inset_0_-1px_0_#1414141f]">
          {LEGAL_PAGES.map(({ label, href }) => (
            <a key={href} href={href} aria-current={href === open ? "page" : undefined}
              className="grid place-items-center font-bold hover:shadow-[inset_0_-3px_0_#14141433] aria-[current=page]:shadow-[inset_0_-3px_0_var(--color-toy-red)] max-[350px]:text-[14px]">
              {label}
            </a>
          ))}
        </nav>
        {close}
      </div>
      {LEGAL_PAGES.map(({ href }) => <section key={href} hidden={href !== open}>{texts[href]}</section>)}
      <p className="!mt-10 text-xs text-ink/60">Last updated: {LEGAL.lastUpdated}</p>
    </article>
  );
}
