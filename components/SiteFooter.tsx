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

/** The footer's link columns: only pages that exist; `soon` shows a muted "soon" tag instead of a link. */
const COLUMNS: { title: string; links: { label: string; href?: string; soon?: boolean }[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "Pet", href: "/pets" },
      { label: "Humans", soon: true },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "How it works", href: "/#how" },
      { label: "Refunds", href: "/refunds" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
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
 * Site footer: a playing cat on the line, with a speech bubble on hover or tap. Under it, the brand
 * and a one-line promise (left), link columns for shopping, help and legal pages (middle) and the
 * social icons (right, or first under the cat on phones); then a thin bottom bar with the © line and the ANPC badge. On phones the
 * brand, columns and icons stack in the centre and the columns sit side by side.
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

        <div className="mx-auto max-w-5xl px-4">
          <div className="flex flex-col items-center gap-7 pb-7 pt-9 text-center lg:flex-row lg:items-start lg:justify-between lg:gap-10 lg:text-left">
            {/* The brand and its promise. */}
            <div className="lg:max-w-[220px]">
              <Link href="/" className="font-display text-xl">
                Un<span className="text-toy-red">boxd</span>
              </Link>
              <p className="mt-2 text-sm text-ink/70">Gifts worth unboxing, made from your photos.</p>
            </div>

            {/* Shop, help and legal links. */}
            <nav aria-label="Footer" className="grid grid-cols-3 gap-x-8 gap-y-2 text-left sm:gap-x-14">
              {COLUMNS.map((col) => (
                <div key={col.title}>
                  <p className="font-display text-xs uppercase tracking-wide">{col.title}</p>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-ink/70">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        {l.href ? (
                          <Link href={l.href} className="hover:text-ink hover:underline">
                            {l.label}
                          </Link>
                        ) : (
                          <span className="whitespace-nowrap text-ink/45">
                            {l.label}{" "}
                            <span className="rounded-full border border-ink/30 px-1.5 text-[10px] font-bold uppercase">soon</span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>

            {/* Social profiles: first on phones and tablets, right under the cat; on the right on wider screens. */}
            <div className="order-first flex gap-2.5 lg:order-none">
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

          {/* The bottom bar: © line, and the ANPC badge. */}
          <div className="flex flex-col items-center gap-4 border-t border-ink/15 py-5 lg:flex-row lg:justify-between">
            <p className="text-xs font-semibold text-ink/60">© {OWNER} · Made with 🐾</p>
            {/* Required for Romanian traders by ANPC (Order 449/2022): official SAL pictogram, linking to ANPC. */}
            <a href="https://www.anpc.ro/sal" target="_blank" rel="noopener noreferrer" className="block">
              <Image src="/anpc-sal.svg" alt="ANPC: Soluționarea alternativă a litigiilor" width={202} height={50} />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
