import ClosePage from "@/components/ClosePage";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { LEGAL } from "@/lib/legal";

/** Shared frame for the legal pages: shared header, a readable text column with a close button, and footer. */
export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />

      <article className="relative mx-auto max-w-2xl px-4 pb-6 pt-5 max-[360px]:pb-20 text-[15px] leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:pr-14 [&_h1]:leading-tight [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-lg [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        <ClosePage className="absolute top-4 right-4" />
        {children}
        <p className="!mt-10 text-xs text-ink/60">Last updated: {LEGAL.lastUpdated}</p>
      </article>

      <SiteFooter />
    </main>
  );
}
