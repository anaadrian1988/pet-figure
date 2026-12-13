import FloatingDoorsBar, { DoorsCtaControl } from "@/components/home/FloatingDoorsBar";
import GiftShelf from "@/components/home/GiftShelf";
import { VectorStepIcon } from "@/components/home/RetroIcons";
import SiteHeader from "@/components/SiteHeader";
import ProductPicker from "@/components/home/ProductPicker";
import SiteFooter from "@/components/SiteFooter";

const STEPS = [
  { icon: "palette" as const, title: "Sniff out a gift", body: "Royal, superhero or astronaut? Dozens of themes for portraits, storybooks and action figures." },
  { icon: "camera" as const, title: "Strike a pose", body: "Sit. Stay. Smile! One\u00a0clear\u00a0photo is all it takes." },
  { icon: "gift" as const, title: "Take a free peek", body: "Your preview is ready in about 30 seconds. No sign-up, no card." },
  {
    icon: "truck" as const,
    title: "Love it? Unbox it",
    body: "Download it right away, or have it printed and sent to your door.",
  },
];

const HOME_FAQ = [
  {
    q: "Can I preview my design for free?",
    a: "Yes! Uploading a photo and seeing your personalised preview is 100% free, with no sign-up or card required. You only pay if you love the result.",
  },
  {
    q: "Can I make gifts for both pets and humans?",
    a: "Yes. Add a photo of a pet or a person and we check who is in it, so your design is made to fit.",
  },
  {
    q: "What products can I put my design on?",
    a: "Every design comes as a digital download. Portraits can also come as a print for your wall or on a mug, T-shirt, hoodie, pillow or card, storybooks as a real book, and action figures on a sticker or a card.",
  },
  {
    q: "What kind of photo works best?",
    a: "Any bright, in-focus photo where faces are clearly visible. Everyday phone photos work great.",
  },
  {
    q: "How long does the free preview take?",
    a: "Most previews are ready right in your browser in about 30 seconds.",
  },
  {
    q: "What happens to my uploaded photo?",
    a: "Your photo is only used to create your personalised design. We never sell your photos or use them for anything else.",
  },
];

export default function HomePage() {

  return (
    <main className="flex flex-1 flex-col overflow-x-clip *:w-full">
      <div className="halftone-soft border-b border-ink/15 pb-6 sm:pb-8">
        <SiteHeader />

        <section className="mx-auto max-w-5xl px-4 pt-5 text-center sm:px-6 sm:pt-8">
          <p className="inline-block -rotate-1 rounded-full border-2 border-ink bg-toy-yellow px-3.5 py-1 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0_#141414]">
            ★ Free preview · Ready in ~30s · No sign-up
          </p>

          <h1 className="mx-auto mt-5 text-balance font-display text-[32px] leading-[1.06] sm:mt-6 sm:text-5xl md:text-[54px]">
            Gifts worth unboxing{" "}
            <br className="hidden sm:inline" />
            <span className="text-toy-red">for pets &amp; their humans</span>
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-[15px] font-medium leading-relaxed text-ink/80 sm:mt-5 sm:text-lg">
            Portraits, pillows, mugs, T-shirts, storybooks and more — custom made from your favourite photos.
          </p>

          <div id="hero-doors" className="mt-6 flex justify-center sm:mt-7">
            <DoorsCtaControl />
          </div>
        </section>

        <GiftShelf />
      </div>

      <ProductPicker />

      {/* Light, airy retro "How it works" on the regular cream background */}
      <section id="how" className="scroll-mt-6 border-t border-ink/15">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">How it works</h2>
            <p className="mt-2 text-sm font-medium text-ink/75 sm:text-base">
              Four quick steps. Easier than bath time.
            </p>
          </div>

          <ol className="relative mt-8 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-7 lg:grid-cols-4 lg:gap-8">
            <div
              aria-hidden
              className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-8 hidden border-t-2 border-dashed border-ink/20 lg:block"
            />

            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="group relative flex items-center gap-4 pl-2.5 text-left sm:flex-col sm:gap-0 sm:pl-0 sm:text-center"
              >
                {/* Phones: icon beside the text, with a dashed line down to the next step. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute -bottom-5 left-[42px] top-1/2 border-l-2 border-dashed border-ink/20 group-last:hidden sm:hidden"
                />
                <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-[3px] border-ink bg-white shadow-[3px_3px_0_#141414]">
                  <span className="absolute -left-2.5 -top-2.5 grid h-7 w-7 place-items-center rounded-full border-2 border-ink bg-toy-yellow font-display text-xs text-ink shadow-[1.5px_1.5px_0_#141414]">
                    {i + 1}
                  </span>
                  <VectorStepIcon kind={s.icon} />
                </div>
                <div className="min-w-0 flex-1 sm:contents">
                  <h3 className="font-display text-base sm:mt-4 sm:text-lg">{s.title}</h3>
                  <p className="mt-1 w-full text-balance text-sm font-medium leading-snug text-ink/75 sm:mt-1.5 sm:leading-relaxed lg:max-w-[250px]">
                    {s.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Home FAQ section on regular cream background */}
      <section id="faq" className="scroll-mt-6 border-t border-ink/15">
        <div className="mx-auto max-w-3xl px-4 pb-8 pt-14 sm:px-6 sm:pb-12 sm:pt-20">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">Questions, answered</h2>
            <p className="mx-auto mt-2 max-w-md text-sm font-medium text-ink/75 sm:text-base">
              Everything you need to know before you try your free preview.
            </p>
          </div>

          <div className="mt-8 space-y-3 sm:mt-10">
            {HOME_FAQ.map((f) => (
              <details
                key={f.q}
                className="group rounded-2xl border-[3px] border-ink bg-white px-4 py-4 open:bg-toy-yellow/15 open:toy-shadow sm:px-6"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold sm:text-[17px]">
                  <span>{f.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-cream group-open:bg-toy-yellow">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      aria-hidden
                      className="transition-transform duration-150 group-open:rotate-45"
                    >
                      <path d="M6 1.5v9M1.5 6h9" />
                    </svg>
                  </span>
                </summary>
                <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/80 sm:text-[15px]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FloatingDoorsBar />

      <SiteFooter />
    </main>
  );
}
