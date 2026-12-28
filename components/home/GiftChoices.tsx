import Image from "next/image";
import Link from "next/link";
import { productHref, SHOP_PRODUCTS } from "@/lib/shop";

/** From `md` up: the line beside each gift, and its card in the colour of the picture's own background. */
const CARDS = {
  portrait: { line: "Solo, or with the whole family", colour: "md:bg-[#e4d7f6]" },
  storybook: { line: "An adventure with you as the hero", colour: "md:bg-[#d3eee0]" },
  "action-figure": { line: "Boxed like a retro toy", colour: "md:bg-[#d0e7f6]" },
};

/** The three gifts, in the order of lib/shop.ts: a picture and a name on phones, one coloured card each from `md`. */
export default function GiftChoices() {
  return (
    <section id="products" aria-labelledby="products-title" className="scroll-mt-24">
      <h2 id="products-title" className="sr-only">What should we make?</h2>
      <ul id="gift-cards" className="grid grid-cols-3 gap-2.5 md:gap-4">
        {SHOP_PRODUCTS.map((product) => {
          const { line, colour } = CARDS[product.id];
          return (
            <li key={product.id} id={product.id} className="scroll-mt-24">
              <Link href={productHref(product)}
                className={`flex h-full flex-col gap-2 rounded-[20px] text-center transition duration-300 ease-out motion-safe:active:scale-[0.985] md:flex-row md:items-center md:gap-3.5 md:rounded-[26px] md:p-3 md:text-left md:hover:shadow-[0_12px_28px_rgba(20,20,20,0.13)] md:motion-safe:hover:-translate-y-1 lg:gap-5 lg:p-3.5 ${colour}`}>
                <div className={`relative h-[104px] shrink-0 overflow-hidden rounded-[20px] min-[500px]:h-[150px] md:size-[76px] lg:size-[clamp(72px,100svh-590px,112px)] ${product.tint}`}>
                  <Image src={`/home/product-${product.id}.webp`} alt="" fill loading="eager"
                    sizes="(min-width: 768px) 112px, 33vw" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold leading-tight md:font-display md:text-[15px] md:font-normal lg:text-base xl:text-[19px]">{product.label}</h3>
                  <p className="mt-1.5 text-[13px] font-semibold leading-snug max-md:hidden lg:text-[14.5px]">{line}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
