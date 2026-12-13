import { getImageProps } from "next/image";

/**
 * The shelf of gifts under the home hero: one long shelf from `md` (768px) up, two shelves
 * on phones and small tablets so every item stays large. Both are illustrations with transparent backgrounds
 * (public/home), so they sit on the hero's cream background. A <picture> makes each device
 * download only the image it shows.
 */
const ALT = "Gifts we make from your photo: portrait, action figure, pillow, mug, T-shirt, storybook and mystery unboxing";

const WIDE = { src: "/home/gift-shelf-one-row.webp", width: 1920, height: 572 };
const STACKED = { src: "/home/gift-shelf-two-rows.webp", width: 1400, height: 1430 };

export default function GiftShelf() {
  const {
    props: { srcSet: wideSrcSet },
  } = getImageProps({ ...WIDE, alt: ALT, sizes: "(min-width: 1024px) 976px, 100vw", priority: true });
  const {
    props: { srcSet: stackedSrcSet, ...img },
  } = getImageProps({ ...STACKED, alt: ALT, sizes: "(min-width: 500px) 480px, 90vw", priority: true });

  return (
    <section className="hero-rise [--hero-order:4] mx-auto mt-9 max-w-5xl px-4 md:mt-8 md:px-6">
      <picture>
        {/* width/height on each source reserve the right shape before the image loads. */}
        <source media="(min-width: 768px)" srcSet={wideSrcSet} width={WIDE.width} height={WIDE.height} />
        <source srcSet={stackedSrcSet} width={STACKED.width} height={STACKED.height} />
        {/* On small tablets the width follows the window height, so both shelves fit on the first screen. */}
        <img
          {...img}
          alt={ALT}
          className="mx-auto h-auto w-[90%] min-[500px]:max-w-[min(480px,max(300px,calc((100svh-26rem)*0.979)))] md:w-full md:max-w-none"
        />
      </picture>
    </section>
  );
}
