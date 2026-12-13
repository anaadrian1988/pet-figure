import Link from "next/link";
import { RetroEmojiSvg } from "@/components/home/RetroIcons";
import { PawIcon } from "@/components/home/ToyIcons";
import { SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";

/** A small blister-pack collector card. */
function FigureArt() {
  return (
    <div className="relative aspect-[896/1152] w-24 -rotate-3 overflow-hidden rounded-xl border-[3px] border-ink bg-toy-blue shadow-[3px_3px_0_#141414] sm:w-32">
      <div className="bg-toy-red px-0.5 pb-2 pt-1 text-center [clip-path:polygon(0_0,100%_0,100%_80%,50%_100%,0_80%)]">
        <p className="font-display text-[11px] text-white [text-shadow:1px_1px_0_#141414] sm:text-sm">BISCUIT</p>
      </div>
      <div className="mx-auto mt-1.5 grid aspect-square w-[68%] place-items-center rounded-[40%] border-2 border-white/70 bg-white/25">
        <PawIcon size="55%" />
      </div>
      <div className="blister-sheen pointer-events-none absolute inset-0" />
    </div>
  );
}

/** A gold-framed royal portrait. */
function PortraitArt() {
  return (
    <div className="aspect-[4/5] w-24 rotate-2 rounded-lg border-[3px] border-ink bg-toy-yellow p-2 shadow-[3px_3px_0_#141414] sm:w-32 sm:p-2.5">
      <div className="flex h-full flex-col items-center justify-center rounded border-2 border-ink bg-cream">
        <div className="relative z-10 -mb-5 sm:hidden"><RetroEmojiSvg emoji="👑" size={34} /></div>
        <div className="sm:hidden"><RetroEmojiSvg emoji="🐶" size={50} /></div>
        <div className="relative z-10 -mb-7 hidden sm:block"><RetroEmojiSvg emoji="👑" size={46} /></div>
        <div className="hidden sm:block"><RetroEmojiSvg emoji="🐶" size={68} /></div>
      </div>
    </div>
  );
}

/** A closed storybook: red spine, page edge and a title on the cover. */
function StorybookArt() {
  return (
    <div className="relative aspect-[4/5] w-24 -rotate-2 sm:w-32">
      <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-lg border-[3px] border-ink bg-white" />
      <div className="relative flex h-full overflow-hidden rounded-lg border-[3px] border-ink bg-toy-blue">
        <div className="w-3 shrink-0 border-r-[3px] border-ink bg-toy-red sm:w-4" />
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-2 p-1.5 text-center">
          <p className="font-display text-[9px] leading-tight text-white sm:text-xs">
            The big
            <br />
            adventure
          </p>
          <RetroEmojiSvg emoji="⭐" size={34} />
        </div>
      </div>
    </div>
  );
}

const ART = { "action-figure": FigureArt, portrait: PortraitArt, storybook: StorybookArt };

const CARD = "toy-card-interactive flex h-full gap-4 rounded-2xl border-[3px] border-ink bg-white p-3 sm:flex-col";

/** One product: its art, what it is, and what a finished design can be bought as. */
function ProductCard({ product }: { product: ShopProduct }) {
  const Art = ART[product.id];
  const body = (
    <>
      <div
        aria-hidden
        className={`halftone-soft grid w-[124px] shrink-0 place-items-center rounded-xl border-[3px] border-ink py-4 sm:h-56 sm:w-full sm:py-0 ${product.tint}`}
      >
        <Art />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start py-1 sm:px-1">
        <h3 className="font-display text-lg leading-tight sm:text-xl">{product.label}</h3>
        <p className="mt-1 text-sm font-medium leading-snug text-ink/75">{product.blurb}</p>
        <p className="mt-2 text-xs font-bold leading-relaxed text-ink/65">{product.makes.map((m) => m.replace(/ /g, "\u00a0").replace(/-/g, "\u2011")).join("\u00a0· ")}</p>
        <span className="mt-auto pt-3">
          <span className="inline-block rounded-lg border-2 border-ink bg-toy-yellow px-3 py-1 font-display text-sm shadow-[2px_2px_0_#141414]">
            Create →
          </span>
        </span>
      </div>
    </>
  );
  return product.href ? (
    <Link href={product.href} className={CARD}>
      {body}
    </Link>
  ) : (
    <div className={CARD}>{body}</div>
  );
}

/** The home page's product picker: action figure, portrait and storybook. */
export default function ProductPicker() {
  return (
    <section id="products" className="mx-auto max-w-5xl scroll-mt-6 px-4 py-14 sm:px-6 sm:py-16">
      <div className="text-center">
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">What should we make?</h2>
        <p className="mx-auto mt-2 max-w-md text-sm font-medium text-ink/75 sm:text-base">
          Pick one, choose a theme and add a photo. Pets and people are both welcome.
        </p>
      </div>
      <ul className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-3 sm:gap-5">
        {SHOP_PRODUCTS.map((p) => (
          <li key={p.id} id={p.id} className="scroll-mt-6">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
