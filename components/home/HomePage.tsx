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
 * Light coming in from the top left, like sunlight through a window: a wide beam and a thin one,
 * narrow where they enter and wider as they fall, with soft edges. They cross the first letters of
 * the headline and fade out towards the shelf.
 *
 * Every size is in fixed pixels and the beams hang off the first word, whose size is the same on
 * every screen, so the light looks the same at any width.
 */
const BEAM_FADE =
  "[mask-image:linear-gradient(90deg,transparent,#000_30%,#000_70%,transparent)] bg-[linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.6)_28%,rgba(255,255,255,.4)_70%,rgba(255,255,255,0))]";

function LightRay() {
  return (
    <span
      className="pointer-events-none absolute left-[2px] top-[-170px] z-20 block h-[640px] w-[260px] origin-top-left rotate-[25deg]"
      aria-hidden
    >
      <span
        className={`absolute left-0 top-0 block h-full w-[180px] [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)] ${BEAM_FADE}`}
      />
      <span
        className={`absolute left-[196px] top-0 block h-full w-[48px] [clip-path:polygon(42%_0,58%_0,100%_100%,0_100%)] ${BEAM_FADE}`}
      />
    </span>
  );
}

/** The Unboxd home page: the shelf of gifts, who it is for, and how it works. */
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col overflow-x-clip *:w-full">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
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

      <section className="mx-auto max-w-5xl px-4 pt-4 text-center">
        <h1 className="mx-auto max-w-2xl font-display text-4xl leading-[1.05]">
          {/* The ray hangs off the first word, so it starts at the first letters on every screen size. */}
          <span className="relative">
            <LightRay />
            Gifts
          </span>{" "}
          worth unboxing
          <br />
          <span className="text-toy-red">for pets and their humans</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-ink/80">
          Figures, storybooks, mugs and more, made from your photos. See a free preview first.
        </p>
      </section>

      <GiftShelf />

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
