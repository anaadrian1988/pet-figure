import Image from "next/image";
import Link from "next/link";
import CatBubble from "@/components/CatBubble";
import { LEGAL } from "@/lib/legal";

/** Social profiles shown as icons in the footer. Paste each profile link into `href`. */
const SOCIAL_LINKS: { name: string; href: string; icon: React.ReactNode }[] = [
  {
    name: "Instagram",
    href: "",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
        <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
        <path d="M10 9l5 3-5 3z" fill="#fff" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.5V11H7v4h3v9h4v-9h3l1-4h-4V8.6c0-.4.3-.6.6-.6z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93zM17.6 20.64h2.04L6.49 3.24H4.3z" />
      </svg>
    ),
  },
];

/** Until the company is registered, the footer shows the brand name instead of a placeholder. */
const OWNER = LEGAL.companyName.startsWith("[") ? "Unboxd" : LEGAL.companyName;

/** The playing cat (1070x456 artwork) rests on the footer line; its resting line is at y=387. */
const CAT_HEIGHT = 83;
const CAT_SINK = Math.round(((456 - 387) / 456) * CAT_HEIGHT);
/** Where the cat sits: shared by the image and the button that shows her speech bubble. */
const CAT_POSITION = "right-[max(0px,calc(50%-32rem-12px))]";
const CAT_STYLE = { height: CAT_HEIGHT, bottom: `calc(100% + 2px - ${CAT_SINK}px)` };

/**
 * Site footer: a playing cat on the line above the social icons (right), with a speech bubble on hover or tap; the © line, the legal
 * links and the ANPC badge on the left. On phones everything stacks in the centre.
 */
export default function SiteFooter() {
  // The page's <main> is a flex column: the spacer keeps at least 56px above the footer, and
  // mt-auto pushes the footer to the bottom of the screen when the page is shorter than it.
  return (
    <>
      <div aria-hidden className="h-14 shrink-0" />
      <footer className="relative mt-auto border-t-2 border-ink">
        {/* Animated cat; visitors who prefer reduced motion get a still copy. */}
        <picture>
          <source srcSet="/cat-playing-still.svg" media="(prefers-reduced-motion: reduce)" />
          <img
            src="/cat-playing.svg"
            alt=""
            aria-hidden
            width={195}
            height={CAT_HEIGHT}
            className={`pointer-events-none absolute ${CAT_POSITION} w-auto`}
            style={CAT_STYLE}
          />
        </picture>
        <CatBubble className={CAT_POSITION} style={CAT_STYLE} />

        <div className="mx-auto flex max-w-5xl flex-col-reverse items-center gap-[18px] px-4 py-[26px] text-center md:flex-row md:justify-between md:gap-4 md:text-left">
          <div>
            <p className="text-sm font-semibold text-ink/85">© {OWNER} · Made with 🐾</p>
            <nav className="mt-1.5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-ink/60 md:justify-start">
              <Link href="/terms" className="hover:underline">Terms</Link>
              <Link href="/privacy" className="hover:underline">Privacy</Link>
              <Link href="/refunds" className="hover:underline">Refunds</Link>
              <Link href="/contact" className="hover:underline">Contact</Link>
            </nav>
            {/* Required for Romanian traders by ANPC (Order 449/2022): official SAL pictogram, linking to ANPC. */}
            <a href="https://www.anpc.ro/sal" target="_blank" rel="noopener noreferrer" className="mt-3.5 inline-block">
              <Image src="/anpc-sal.svg" alt="ANPC: Soluționarea alternativă a litigiilor" width={202} height={50} />
            </a>
          </div>

          <div className="flex gap-2.5">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.name}
                href={s.href || "#"}
                {...(s.href ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                aria-label={s.name}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-white shadow-[2px_2px_0_#141414] transition-transform hover:-translate-y-0.5"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}
