import { headers } from "next/headers";
import DeliveryRule from "@/components/DeliveryRule";
import HomeFaq from "@/components/home/HomeFaq";
import HeroGifts from "@/components/home/HeroGifts";
import HomeHeader, { CreateGiftButton } from "@/components/home/HomeHeader";
import GiftPhotos from "@/components/home/GiftPhotos";
import PhoneToWall from "@/components/home/PhoneToWall";
import Reveal from "@/components/home/Reveal";
import { VectorStepIcon } from "@/components/home/RetroIcons";
import SiteFooter from "@/components/SiteFooter";
import { UNPAID_RETENTION_DAYS } from "@/lib/cleanup";
import { visitorCountry } from "@/lib/region";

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

const title = "font-display text-[25px]/[1.08] sm:text-3xl md:text-4xl lg:text-[40px]/[1.08]";

export default function HomePage() {
  // Not awaited: the page shows at once, and only the prices wait for the country.
  const country = headers().then((sent) => visitorCountry(sent));

  return (
    <main className="flex flex-1 flex-col overflow-x-clip *:w-full">
      <HomeHeader>
        {/* What it is, the button and the first picture on one phone screen. From `md` the pictures sit beside the text. */}
        <div className="mx-auto max-w-6xl pt-2 pb-7 md:grid md:grid-cols-[1fr_1.1fr] md:items-center md:gap-8 md:px-6 md:pt-5 md:pb-16 lg:grid-cols-[468fr_580fr] lg:gap-14">
          <div className="px-4 md:px-0">
            <h1 className="hero-rise text-balance font-display text-[clamp(25px,7.45vw,29px)]/[1.1] min-[500px]:text-[40px]/[1.07] md:text-[34px]/[1.07] lg:text-[42px]/[1.07] xl:text-[46px]/[1.07]">
              Gifts worth unboxing <span className="text-toy-red">for pets &amp; their humans</span>
            </h1>
            <p className="hero-rise [--hero-order:1] mt-2.5 text-pretty font-medium leading-[1.45] text-ink/75 md:mt-4 md:leading-relaxed lg:text-lg">
              Portraits, pillows, mugs, T-shirts and more, custom made from your favourite photos.
            </p>
            <div className="hero-rise [--hero-order:2] mt-[18px] text-center md:mt-6 md:w-[280px] md:max-w-full">
              <CreateGiftButton />
              <p className="mt-2.5 text-sm font-medium text-ink/75">Free preview · No sign-up, no card</p>
            </div>
          </div>
          <div id="gift-cards" className="hero-rise [--hero-order:3] mt-[18px] min-w-0 md:mt-0"><HeroGifts guess={country} /></div>
        </div>

        <PhoneToWall guess={country} />

        {/* The other way in: the gift first, then the photo */}
        <section id="gifts" aria-labelledby="gifts-title" className="scroll-mt-12">
          <div className="mx-auto max-w-6xl px-4 py-11 sm:px-6 md:py-20">
            <h2 id="gifts-title" className={title}>Pick a gift, <span className="text-toy-red max-sm:block">add your photo</span></h2>
            <DeliveryRule guess={country} className="mt-2 text-sm text-ink/75 md:text-base" />
            <div className="mt-5 md:mt-7"><GiftPhotos guess={country} /></div>
          </div>
        </section>

        <section id="how" aria-labelledby="how-title" className="scroll-mt-12">
          <div className="mx-auto max-w-6xl px-4 pb-11 sm:px-6 md:pb-20">
            <h2 id="how-title" className={title}>How it works</h2>
            <p className="mt-2 text-sm font-medium text-ink/75 md:text-base">Four quick steps. Easier than bath time.</p>
            <ol className="mt-[22px] grid gap-2.5 md:mt-8 md:grid-cols-2 md:gap-5">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <Reveal order={i} className="flex h-full gap-4 rounded-2xl bg-cream-soft px-4 py-[18px]">
                    <div className="relative grid size-[52px] shrink-0 place-items-center rounded-[14px] border border-cream-line bg-white">
                      <span className="absolute -top-[9px] -left-[9px] grid size-6 place-items-center rounded-full bg-create-yellow text-[13px] font-extrabold">{i + 1}</span>
                      <VectorStepIcon kind={s.icon} />
                    </div>
                    <div>
                      <h3 className="text-[17px]/[1.3] font-extrabold">{s.title}</h3>
                      <p className="mt-[3px] text-sm/[1.45] font-medium text-pretty text-ink/75">{s.body}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
            <div className="mx-auto mt-[18px] md:mt-7 md:w-[280px]"><CreateGiftButton /></div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-12">
          <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-6 md:pb-10">
            <h2 id="faq-title" className={title}>Got questions?</h2>
            <p className="mt-2 text-sm font-medium text-ink/75 md:text-base">Quick answers before you start.</p>
            <div className="mt-[18px] md:mt-7"><HomeFaq guess={country} keptDays={UNPAID_RETENTION_DAYS} /></div>
          </div>
        </section>

        <SiteFooter />
      </HomeHeader>
    </main>
  );
}
