import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/home/Reveal";
import { itemsFor } from "@/lib/catalogue";
import { SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";

/** A hairline outline, like the questions, so the pictures and the Create button stand out. */
const CARD =
  "group flex h-full cursor-pointer gap-4 rounded-2xl border-[0.5px] border-ink/15 bg-white p-3 transition duration-300 ease-out hover:shadow-[0_12px_28px_rgba(20,20,20,0.13)] motion-safe:hover:-translate-y-1 motion-safe:active:scale-[0.985] sm:flex-col";

/** One product: its picture (public/home/product-<id>.webp), what it is, and what a finished design can be bought as. */
function ProductCard({ product }: { product: ShopProduct }) {
  const makes = itemsFor(product.id).map((item) => item.short ?? item.name);
  const body = (
    <>
      {/* Beside the text on phones (sides cropped), the whole square picture above it from `sm`. */}
      <div className={`relative w-[124px] shrink-0 overflow-hidden rounded-xl sm:aspect-square sm:w-full ${product.tint}`}>
        <Image
          src={`/home/product-${product.id}.webp`}
          alt=""
          fill
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 240px"
          className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start py-1 sm:px-1">
        <h3 className="font-display text-lg leading-tight sm:text-xl">{product.label}</h3>
        <p className="mt-1 text-sm font-medium leading-snug text-ink/75">{product.blurb}</p>
        <p className="mt-2 text-xs font-bold leading-relaxed text-ink/65">{makes.map((m) => m.replace(/ /g, "\u00a0").replace(/-/g, "\u2011")).join("\u00a0· ")}</p>
        <span className="mt-auto pt-3">
          <span className="btn-tint inline-block rounded-lg bg-create-yellow px-[16.5px] py-[6.5px] font-display text-xs/5 tracking-[0.4px] shadow-[0_1px_3px_rgba(90,60,10,0.14)]">{product.id === "storybook" ? "Preview" : "Create"} <span aria-hidden>→</span></span>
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

/** The home page's product picker, in the order of lib/shop.ts. What each one can be bought as comes from lib/catalogue.ts. */
export default function ProductPicker() {
  return (
    <section id="products" className="mx-auto max-w-5xl scroll-mt-6 px-4 py-14 sm:px-6 sm:py-16">
      <div className="text-center">
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl">What should we make?</h2>
        <p className="mx-auto mt-2 max-w-md text-sm font-medium text-ink/75 sm:text-base">
          Pick one, choose a theme and add a photo. Pets and people are both welcome.
        </p>
      </div>
      <ul id="gift-cards" className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-3 sm:gap-5">
        {SHOP_PRODUCTS.map((p, i) => (
          <li key={p.id} id={p.id} className="scroll-mt-24">
            <Reveal order={i} className="h-full">
              <ProductCard product={p} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
