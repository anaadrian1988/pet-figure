import Image from "next/image";
import Link from "next/link";
import { GIFTS_LINK } from "@/lib/shop";

/**
 * The three ways in: a picture and a name on phones, and from `md` one card each, in the colour of its picture's own
 * background and with a line about it. Action figures are in the menu and in the Create a gift window.
 */
const CARDS = [
  { id: "portrait", label: "Portrait", href: "/portrait", line: "Solo, or with the whole family", tint: "bg-toy-lavender", colour: "md:bg-[#e4d7f6]" },
  { id: "storybook", label: "Storybook", href: "/storybook", line: "An adventure with you as the hero", tint: "bg-toy-mint", colour: "md:bg-[#d3eee0]" },
  { id: "gifts", label: GIFTS_LINK.label, href: GIFTS_LINK.href, line: "Your face on a mug, T-shirt or hoodie", tint: "bg-toy-sky", colour: "md:bg-[#d0e7f6]" },
];

export default function GiftChoices() {
  return (
    <section id="products" aria-labelledby="products-title" className="scroll-mt-24">
      <h2 id="products-title" className="sr-only">What should we make?</h2>
      <ul id="gift-cards" className="grid grid-cols-3 gap-2.5 md:gap-4">
        {CARDS.map(({ id, label, href, line, tint, colour }) => (
          <li key={id}>
            <Link href={href}
              className={`flex h-full flex-col gap-2 rounded-[20px] text-center transition duration-300 ease-out motion-safe:active:scale-[0.985] md:flex-row md:items-center md:gap-3.5 md:rounded-[26px] md:p-3 md:text-left md:hover:shadow-[0_12px_28px_rgba(20,20,20,0.13)] md:motion-safe:hover:-translate-y-1 lg:gap-5 lg:p-3.5 ${colour}`}>
              <div className={`relative h-[104px] shrink-0 overflow-hidden rounded-[20px] min-[500px]:h-[150px] md:size-[76px] lg:size-[clamp(72px,100svh-590px,112px)] ${tint}`}>
                <Image src={`/home/product-${id}.webp`} alt="" fill loading="eager"
                  sizes="(min-width: 768px) 112px, 33vw" className="object-cover" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold leading-tight whitespace-nowrap max-[350px]:text-[13px] md:font-display md:text-[15px] md:font-normal lg:text-base xl:text-[19px]">{label}</h3>
                <p className="mt-1.5 text-[13px] font-semibold leading-snug max-md:hidden lg:text-[14.5px]">{line}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
