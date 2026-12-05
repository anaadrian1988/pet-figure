import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { occasionsFor, type Occasion } from "@/lib/occasions";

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
      className="mx-auto aspect-[896/1152] w-24 -rotate-3 overflow-hidden rounded-xl border-[3px] border-ink bg-toy-blue"
      aria-hidden
    >
      <div className="bg-toy-red px-0.5 pb-2 pt-1 text-center [clip-path:polygon(0_0,100%_0,100%_80%,50%_100%,0_80%)]">
        <p className="font-display text-[11px] text-white [text-shadow:1px_1px_0_#141414]">BISCUIT</p>
      </div>
      <div className="mx-2.5 mt-1.5 grid aspect-square place-items-center rounded-[40%] bg-white/25 text-[34px]">🐶</div>
    </div>
  );
}

const chip = "shrink-0 rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-extrabold transition";

/** The pet page: optional occasion chips and the styles we can make. */
export default function PetsPage({ occasion }: { occasion?: Occasion }) {
  const query = occasion ? `?occasion=${occasion.id}` : "";

  return (
    <main className="flex-1">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-display text-xl">
          Pet<span className="text-toy-red">Figure</span>
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-4 pb-12 pt-2">
        <h1 className="font-display text-3xl leading-[1.05] md:text-[40px]">
          Made for your <span className="text-toy-red">pet</span>
        </h1>

        <p className="mt-6 text-sm font-black">
          Occasion <span className="font-semibold text-ink/60">(optional)</span>
        </p>
        <nav aria-label="Occasion" className="mt-2 flex gap-2 overflow-x-auto pb-1">
          <Link href="/pets" aria-current={!occasion ? "page" : undefined} className={`${chip} ${!occasion ? "bg-ink text-white" : "bg-white hover:bg-toy-yellow"}`}>
            All
          </Link>
          {occasionsFor("pet").map((o) => {
            const active = occasion?.id === o.id;
            return (
              <Link
                key={o.id}
                href={`/pets/${o.id}`}
                aria-current={active ? "page" : undefined}
                className={`${chip} ${active ? "bg-ink text-white" : "bg-white hover:bg-toy-yellow"}`}
              >
                {o.emoji} {o.label}
              </Link>
            );
          })}
        </nav>

        <p className="mt-6 text-sm font-black">What should we make?</p>
        <ul className="mt-2.5 grid grid-cols-2 gap-3.5 md:grid-cols-3">
          {PET_STYLES.map((s) =>
            s.href ? (
              <li key={s.id}>
                <Link
                  href={`${s.href}${query}`}
                  className="block h-full rounded-2xl border-4 border-ink bg-white px-3 py-4 text-center toy-shadow transition-transform hover:-translate-y-0.5"
                >
                  <FigureThumb />
                  <p className="mt-2.5 font-display text-base">{s.label}</p>
                  <p className="mt-0.5 text-[13px] text-ink/70">{s.blurb}</p>
                  <span className="mt-2.5 inline-block rounded-xl border-[3px] border-ink bg-toy-red px-3.5 py-1.5 font-display text-[13px] text-white shadow-[3px_3px_0_#141414]">
                    Make one →
                  </span>
                </Link>
              </li>
            ) : (
              <li
                key={s.id}
                className="rounded-2xl border-4 border-ink bg-white px-3 py-4 text-center opacity-55 toy-shadow"
              >
                <div className="grid min-h-[124px] place-items-center text-[52px]" aria-hidden>
                  {s.emoji}
                </div>
                <p className="mt-2.5 font-display text-base">{s.label}</p>
                <span className="mt-1.5 inline-block rounded-full border-2 border-ink bg-cream px-2 py-px text-[10px] font-black uppercase">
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
