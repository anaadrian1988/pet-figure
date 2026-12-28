"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import ClosePage from "@/components/ClosePage";
import { LEGAL_PAGES } from "@/lib/legal";
import { clickedLegalPage } from "./clickedLegalPage";
import LegalTexts from "./LegalTexts";

/**
 * The legal texts on their own page, for a visitor who comes straight to one: from a search, an email or a new tab. Each
 * has its own address, which takes the place of the one before, so the X and Back don't go through the tabs.
 */
export default function LegalPage({ header, retentionDays, footer }: { header: ReactNode; retentionDays: number; footer: ReactNode }) {
  const pathname = usePathname();
  const open = LEGAL_PAGES.find(({ href }) => href === pathname)?.href ?? "/terms";

  // Every link to a legal text on this page, also in the texts, the menu and the footer, works like its tab.
  function openText(event: MouseEvent) {
    const page = clickedLegalPage(event);
    if (!page) return;
    event.preventDefault();
    if (page.href !== pathname) window.history.replaceState(null, "", page.href);
    document.title = `${page.label} · Unboxd`;
    if (!(event.target as Element).closest("[data-tabs]")) window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <main className="flex flex-1 flex-col *:w-full" onClickCapture={openText}>
      {header}
      <LegalTexts open={open} retentionDays={retentionDays} close={<ClosePage plain className="-mr-2.5" />} />
      {footer}
    </main>
  );
}
