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
 * A glass glare across the hero, like light on a toy box window: a wide and a thin band that come
 * in from the left, cross the first letters of the headline and fade out at the shelf.
 */
function LightRay() {
  return (
    <span
      className="pointer-events-none absolute left-[-6px] top-[-24px] md:left-[-30px] z-20 flex h-[380px] w-[clamp(90px,15vw,160px)] origin-top-left rotate-[25deg] justify-center gap-[9%] md:h-[470px]"
      aria-hidden
    >
      <span className="block w-[58%] rounded-full bg-[linear-gradient(rgba(255,255,255,.05),rgba(255,255,255,.6)_25%,rgba(255,255,255,.55)_70%,rgba(255,255,255,0))]" />
      <span className="block w-[16%] rounded-full bg-[linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.6)_30%,rgba(255,255,255,.5)_75%,rgba(255,255,255,0))]" />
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
