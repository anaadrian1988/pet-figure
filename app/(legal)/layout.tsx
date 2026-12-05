import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { LEGAL } from "@/lib/legal";

/** Shared frame for the legal pages: logo, a readable text column, and links between them. */
export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-display text-xl">
          Pet<span className="text-toy-red">Figure</span>
        </Link>
      </header>

      {/* At least one screen tall, so short pages (Contact) keep the footer below the fold like the others. */}
      <article className="mx-auto min-h-svh max-w-2xl px-4 pb-16text-[15px] leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:leading-tight [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-lg [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
        <p className="!mt-10 text-xs text-ink/60">Last updated: {LEGAL.lastUpdated}</p>
      </article>

      <SiteFooter />
    </main>
  );
}
