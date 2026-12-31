import Image from "next/image";

/**
 * Path of an emoji's Noto Emoji SVG in public/icons/noto/ (Apache 2.0, licence in that folder).
 * Files are named by code points joined with "_", without the FE0F variation selector, like Noto's own.
 */
export function notoSrc(emoji: string): string {
  const code = [...emoji]
    .filter((c) => c !== "️")
    .map((c) => c.codePointAt(0)!.toString(16))
    .join("_");
  return `/icons/noto/${code}.svg`;
}

/** Shows an emoji as its Noto Emoji image, so it looks the same on every phone and computer. */
export default function NotoEmoji({ emoji, size, className = "", eager }: { emoji: string; size: number; className?: string; eager?: boolean }) {
  return (
    <Image
      src={notoSrc(emoji)}
      alt=""
      aria-hidden
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size }}
    />
  );
}
