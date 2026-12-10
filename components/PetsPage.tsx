import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

/** Style tiles on /pets. Only styles with an `href` are live; the rest show "Coming soon". */
const PET_STYLES: { id: string; label: string; emoji: string; blurb?: string; href?: string }[] = [
  { id: "action-figure", label: "Action figure", emoji: "🐶", blurb: "Your pet boxed as a retro toy", href: "/pets/action-figure" },
  { id: "storybook", label: "Storybook", emoji: "📖" },
  { id: "royal-portrait", label: "Royal portrait", emoji: "👑" },
  { id: "trading-card", label: "Trading card", emoji: "🃏" },
  { id: "cartoon", label: "Cartoon", emoji: "🎨" },
  { id: "watercolour", label: "Watercolour", emoji: "🖌️" },
];

/** A small toy-box card, the thumbnail of the action-figure style. */
function FigureThumb() {
  return (
    <div
      className="relative mx-auto aspect-[896/1152] w-24 -rotate-3 overflow-hidden rounded-xl border-[3px] border-ink bg-toy-blue shadow-[3px_3px_0_#141414]"
      aria-hidden
    >
      <div className="bg-toy-red px-0.5 pb-2 pt-1 text-center [clip-path:polygon(0_0,100%_0,100%_80%,50%_100%,0_80%)]">
        <p className="font-display text-[11px] text-white [text-shadow:1px_1px_0_#141414]">BISCUIT</p>
      </div>
      <div className="mx-2.5 mt-1.5 grid aspect-square place-items-center rounded-[40%] border border-white/60 bg-white/25 text-[34px]">
        🐶
      </div>
      <div className="blister-sheen pointer-events-none absolute inset-0" />
    </div>
  );
}

/** The pet page: the styles we can make. */
export default function PetsPage() {
  return (
    <main className="flex flex-1 flex-col *:w-full">
      <SiteHeader />

      <section className="mx-auto max-w-5xl px-4 pb-12 pt-3 md:pb-20 md:pt-10">
        <h1 className="font-display text-3xl leading-[1.05] md:text-5xl">
          Made for your <span className="text-toy-red">pet</span>
        </h1>

        <p className="mt-4 max-w-md text-base font-medium text-ink/80 sm:text-lg">
          Birthday, Christmas, adoption day or in memory: every style has a theme for it. Pick one to start.
        </p>

        {/* A small heading with a fine line running to the right edge. */}
        <div className="mt-6 flex items-center gap-3 md:mt-12 md:gap-4">
          <h2 className="font-display text-sm uppercase tracking-wide md:text-base">What should we make?</h2>
          <span aria-hidden className="h-px flex-1 bg-ink/20" />
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-4 md:mt-6 md:grid-cols-3 md:gap-6">
          {PET_STYLES.map((s) =>
            s.href ? (
              <li key={s.id}>
                <Link
                  href={s.href}
                  className="toy-card-interactive block h-full rounded-2xl border-[3px] border-ink bg-white px-3 py-5 text-center"
                >
                  <FigureThumb />
                  <p className="mt-3 font-display text-base">{s.label}</p>
                  <p className="mt-0.5 text-[13px] font-medium text-ink/70">{s.blurb}</p>
                  <span className="toy-btn mt-3 inline-block rounded-xl border-[3px] border-ink bg-toy-red px-4 py-1.5 font-display text-[13px] text-white">
                    Make one →
                  </span>
                </Link>
              </li>
            ) : (
              <li
                key={s.id}
                className="rounded-2xl border-[3px] border-ink/70 bg-white/85 px-3 py-5 text-center shadow-[3px_3px_0_rgba(20,20,20,0.4)]"
              >
                <div className="grid min-h-[124px] place-items-center text-[52px]" aria-hidden>
                  {s.emoji}
                </div>
                <p className="mt-3 font-display text-base text-ink/75">{s.label}</p>
                <span className="mt-2 inline-block rounded-full border-2 border-ink/40 bg-cream px-2.5 py-0.5 text-[10px] font-black uppercase text-ink/60">
                  Coming soon
                </span>
              </li>
            ),
          )}
        </ul>
      </section>

      <SiteFooter />
    </main>
  );
}
