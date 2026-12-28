import Image from "next/image";
import Link from "next/link";
import "./HeroPhoto.css";

/** The homepage's big picture: a photo on the table and the portrait made from it on the wall. Opens the portraits. */
export default function HeroPhoto({ className = "" }: { className?: string }) {
  return (
    <Link href="/portrait" aria-label="Create a portrait" className={`hero-photo ${className}`}>
      <Image src="/home/hero-wall.webp" alt="" fill preload className="hero-wall"
        sizes="(min-width: 1024px) 604px, (min-width: 768px) 50vw, 100vw" />
      <span className="hero-frame">
        <Image src="/portrait/royal-dog.webp" alt="" width={720} height={969} loading="eager"
          sizes="(min-width: 768px) 210px, 45vw" />
      </span>
      <span className="hero-snapshot">
        <Image src="/portrait/photo-dog.webp" alt="" width={320} height={320} loading="eager" sizes="108px" />
        Your photo
      </span>
    </Link>
  );
}
