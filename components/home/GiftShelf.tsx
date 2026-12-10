import { getImageProps } from "next/image";

/**
 * The shelf of gifts under the home hero: one wide shelf from `sm` (640px) up, two stacked shelves
 * on phones so every item stays large. Both are illustrations with transparent backgrounds
 * (public/home), so they sit on the hero's cream background. A <picture> makes each device
 * download only the image it shows.
 */
const ALT = "Gifts we make from your photo: portrait, pillow, mug, T-shirt, storybook and mystery unboxing";

const WIDE = { src: "/home/gift-shelf-wide.webp", width: 1888, height: 466 };
const STACKED = { src: "/home/gift-shelf-stacked-panel.webp", width: 1806, height: 1374 };

export default function GiftShelf() {
  const {
    props: { srcSet: wideSrcSet },
  } = getImageProps({ ...WIDE, alt: ALT, sizes: "(min-width: 1024px) 976px, 100vw", priority: true });
  const {
    props: { srcSet: stackedSrcSet, ...img },
  } = getImageProps({ ...STACKED, alt: ALT, sizes: "90vw", priority: true });

  return (
    <section className="mx-auto mt-9 max-w-5xl px-4 sm:mt-8 sm:px-6">
      <picture>
        {/* width/height on each source reserve the right shape before the image loads. */}
        <source media="(min-width: 640px)" srcSet={wideSrcSet} width={WIDE.width} height={WIDE.height} />
        <source srcSet={stackedSrcSet} width={STACKED.width} height={STACKED.height} />
        <img {...img} alt={ALT} className="mx-auto h-auto w-[90%] sm:w-full" />
      </picture>
    </section>
  );
}
