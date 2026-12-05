import Link from "next/link";
import GiftShelf from "@/components/home/GiftShelf";
import { HumansIcon } from "@/components/home/ToyIcons";
import SiteFooter from "@/components/SiteFooter";

const STEPS = [
  { emoji: "📸", title: "Add your photos", body: "One clear photo, or a few for before-and-after and family gifts." },
  { emoji: "🎨", title: "Pick a style", body: "Action figure, storybook, portrait and more." },
  { emoji: "🎁", title: "See a free preview", body: "Your design in about 30 seconds. No sign-up, nothing to pay." },
  {
    emoji: "🚚",
    title: "Digital or printed",
    body: "Download it instantly, or get it printed on a mug, T-shirt, keychain, book or frame and delivered to your door.",
  },
];

/**
 * A dome pendant lamp hanging on the left, its wire tied to the "D" of the logo. It tilts towards
 * the shelf and shines a soft cone of light down onto it, as if someone is checking the shelf.
 * The logo has a fixed size, so the knot always sits under the "D".
 *
 * `--lamp-x` is where the lamp hangs, from the left of the hero's content: tucked in on the left on
 * phones, a little further in on wider screens. The light sits behind the text and items (the
 * page's <main> is isolated), so they stay crisp.
 */
function LampLight() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-[60px] top-0 -z-10 mx-auto max-w-5xl px-4 [--lamp-x:34px] sm:[--lamp-x:150px]"
    >
      <div className="relative h-full">
        {/* The wire, from a knot under the "D" down to the lamp: towards the left on phones, the right on wider screens. */}
        <svg className="absolute left-0 top-[-26px] overflow-visible sm:hidden" width="90" height="50" viewBox="0 0 90 50">
          <path d="M82 2 C 80 34, 40 14, 34 26 V 48" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
          <circle cx="82" cy="2" r="3" fill="#141414" />
        </svg>
        <svg className="absolute left-0 top-[-26px] hidden overflow-visible sm:block" width="160" height="50" viewBox="0 0 160 50">
          <path d="M82 2 C 92 40, 140 18, 150 24 V 48" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
          <circle cx="82" cy="2" r="3" fill="#141414" />
        </svg>
        {/* A warm glow where the light leaves the shade. */}
        <div
          className="absolute top-[14px] h-[90px] w-[130px] -translate-x-1/2"
          style={{ left: "calc(var(--lamp-x) + 16px)", background: "radial-gradient(closest-side at 50% 45%, rgba(255,236,170,.95), rgba(255,243,205,.55) 55%, rgba(255,247,222,0))" }}
        />
        {/* The cone of light, as wide as the shade's mouth where it starts, fanning out over the whole shelf. */}
        <div className="absolute inset-x-0 bottom-0 top-[44px] blur-[5px]">
          <div
            className="h-full"
            style={{
              clipPath: "polygon(calc(var(--lamp-x) - 2px) 0, calc(var(--lamp-x) + 34px) 0, 97% 100%, 3% 100%)",
              background: "linear-gradient(rgba(255,240,185,1), rgba(255,252,236,.9) 18%, rgba(255,255,255,.6) 50%, rgba(255,255,255,.2))",
            }}
          />
        </div>
        {/* The lamp, tilted towards the shelf: a socket, a red dome shade, the dark inside of its rim and the bulb. */}
        <svg
          className="absolute top-[22px] -translate-x-1/2 rotate-[-28deg] [transform-origin:50%_0]"
          style={{ left: "var(--lamp-x)" }}
          width="50"
          height="46"
          viewBox="0 0 60 55"
        >
          <rect x="25" y="1.5" width="10" height="9" rx="2" fill="#141414" />
          <path
            d="M6 41 C 6 22, 16 10, 30 10 C 44 10, 54 22, 54 41 Z"
            fill="color-mix(in srgb, var(--toy-red) 72%, #fff6e5)"
            stroke="#141414"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M15 33 C 15 24, 19 18, 25 16" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="44" r="7" fill="#fff8d6" stroke="#141414" strokeWidth="2.5" />
          <ellipse cx="30" cy="41" rx="24" ry="4.5" fill="#7a2c24" stroke="#141414" strokeWidth="3" />
          <path d="M23 43.5 A 7 7 0 0 0 37 43.5" fill="#fff8d6" stroke="#141414" strokeWidth="2.5" />
        </svg>
      </div>
    </div>
  );
}

/** The Unboxd home page: the shelf of gifts, who it is for, and how it works. */
export default function HomePage() {
  return (
    <main className="isolate flex flex-1 flex-col overflow-x-clip *:w-full">
      <header className="mx-auto flex h-[70px] max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-display text-xl">
          Un<span className="text-toy-red">boxd</span>
        </Link>
        <a
          href="#who"
          className="rounded-xl border-[3px] border-ink bg-toy-red px-3 py-1.5 font-display text-sm text-white shadow-[3px_3px_0_#141414]"
        >
          Try free
        </a>
      </header>

      {/* The hero and the shelf share the lamp light. */}
      <div className="relative">
        <LampLight />
        <section className="mx-auto max-w-5xl px-4 pt-[76px] text-center">
          <h1 className="mx-auto max-w-2xl font-display text-4xl leading-[1.05]">
            Gifts worth unboxing
            <br />
            <span className="text-toy-red">for pets and their humans</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-ink/80">
            Figures, storybooks, mugs and more, made from your photos. See a free preview first.
          </p>
        </section>

        <GiftShelf />
      </div>

      <section id="who" className="mx-auto max-w-5xl scroll-mt-4 px-4 pt-11">
        <h2 className="text-center font-display text-2xl md:text-3xl">Who is it for?</h2>
        <div className="mx-auto mt-5 grid max-w-[560px] grid-cols-2 gap-3">
          <Link
            href="/pets"
            className="block rounded-2xl border-4 border-ink bg-toy-yellow px-2 py-4 text-center toy-shadow transition-transform hover:-translate-y-0.5"
          >
            <div className="grid h-[60px] [place-items:end_center] text-[40px] leading-none" aria-hidden>
              🐾
            </div>
            <p className="mt-1 font-display text-base">Pet</p>
            <p className="mt-1 text-xs font-extrabold">Start →</p>
          </Link>
          <div className="rounded-2xl border-4 border-ink bg-white px-2 py-4 text-center opacity-55 toy-shadow">
            <div className="grid h-[60px] [place-items:end_center]">
              <HumansIcon size="72px" />
            </div>
            <p className="mt-1 font-display text-base">Humans</p>
            <span className="mt-1.5 inline-block rounded-full border-2 border-ink bg-cream px-2 text-[10px] font-black uppercase">
              Coming soon
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="text-center font-display text-2xl md:text-3xl">How it works</h2>
        <ol className="mt-5 grid grid-cols-2 gap-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border-4 border-ink bg-white p-4 toy-shadow">
              <div className="text-3xl" aria-hidden>
                {s.emoji}
              </div>
              <p className="mt-2 font-display text-base">
                {i + 1}. {s.title}
              </p>
              <p className="mt-1 text-sm text-ink/75">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <SiteFooter />
    </main>
  );
}
