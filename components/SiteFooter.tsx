import Image from "next/image";
import Link from "next/link";
import CatBubble from "@/components/CatBubble";
import { BrandMark } from "@/components/SiteHeader";
import { LEGAL } from "@/lib/legal";
import { CATEGORIES } from "@/lib/themes";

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
  ...CATEGORIES.map((c) => ({
    title: c.label,
    links: [
      ...c.themes.slice(0, 3).map((t) => ({ label: t.label, href: t.href, soon: !t.href })),
      { label: `All ${c.label.toLowerCase()} themes`, href: `/#${c.id}` },
    ],
  })),
  {
    title: "Help",
    links: [
      { label: "How it works", href: "/#how" },
      { label: "Refunds", href: "/refunds" },
      { label: "Support", href: "/contact" },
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
/** Aligned to the right side of the max-w-6xl (72rem -> 36rem half-width) container. */
const CAT_POSITION = "right-[max(8px,calc(50%-36rem+12px))]";
const CAT_STYLE = { height: CAT_HEIGHT, bottom: `calc(100% + 3px - ${CAT_SINK}px)` };

/**
 * Full-width adaptive footer (inspired by evertiles.io's 6-column structure):
 * - Mobile: full width with comfortable `px-5` edge padding (never crammed in the middle),
 *   brand + tagline + social buttons spanning across the top, followed by an equal 2x2 link grid.
 * - Desktop (`md+`): 6-column layout across `max-w-6xl` (2 cols brand/socials + 4 link columns).
 */
export default function SiteFooter() {
  return (
    <>
      <div aria-hidden className="h-16 shrink-0" />
      <footer className="relative mt-auto border-t-[3px] border-ink bg-cream-deep px-4 sm:px-6">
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

        <div className="mx-auto w-full max-w-6xl">
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 pb-10 pt-11 md:grid-cols-6 lg:gap-x-10">
            {/* Brand, promise, and social icons (full width on mobile, 2 cols on desktop). */}
            <div className="col-span-2">
              <Link href="/" aria-label="Unboxd home" className="inline-block">
                <BrandMark />
              </Link>
              <p className="mt-3 max-w-xs text-sm font-medium leading-relaxed text-ink/75">
                Gifts worth unboxing, made from your favourite photos — for pets and their humans.
              </p>

              {/* Social profiles */}
              <div className="mt-5 flex items-center gap-2.5">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.name}
                    href={s.href || "#"}
                    {...(s.href ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    aria-label={s.name}
                    className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-white"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* 4 Link columns: clean equal-width 2x2 grid on phones, 4 columns on desktop. */}
            {COLUMNS.map((col) => (
              <div key={col.title} className="min-w-0">
                <p className="font-display text-xs uppercase tracking-wider text-ink">{col.title}</p>
                <ul className="mt-3 space-y-2 text-sm font-medium text-ink/75">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.href ? (
                        <Link href={l.href} className="hover:text-ink hover:underline">
                          {l.label}
                        </Link>
                      ) : (
                        <span className="inline-flex flex-wrap items-center gap-1.5 text-ink/55">
                          <span>{l.label}</span>
                          <span className="rounded-full border border-ink/30 bg-cream px-1.5 text-[10px] font-bold uppercase leading-tight">
                            soon
                          </span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar: full width across max-w-6xl */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-ink/15 py-6 sm:flex-row">
            <p className="text-xs font-semibold text-ink/65">© {OWNER} · Made with 🐾</p>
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
