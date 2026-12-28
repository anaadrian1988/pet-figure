import Image from "next/image";
import Link from "next/link";

/** The homepage's big picture: a photo on the table and the portrait made from it on the wall. Opens the portraits. */
export default function HeroPhoto({ className = "" }: { className?: string }) {
  return (
    <Link href="/portrait" aria-label="Create a portrait" className={`relative block overflow-hidden bg-[#e6d8c4] ${className}`}>
      {/* Placed so that the whole frame and the photo on the table still fit when the box is only 60% as high as it is
          wide, its lowest on phones. */}
      <Image src="/home/hero-royal-dog.webp" alt="" fill preload quality={90} className="object-cover object-[35%_60%]"
        sizes="(min-width: 1024px) 604px, (min-width: 768px) 50vw, 100vw" />
    </Link>
  );
}
