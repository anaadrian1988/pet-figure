"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSavedFigures } from "@/lib/myFigures";
import { productHref, SHOP_PRODUCTS } from "@/lib/shop";

const MENU_LINKS: { label: string; href: string }[] = [
  { label: "Home", href: "/" },
  ...SHOP_PRODUCTS.map((p) => ({ label: p.label, href: productHref(p) })),
  { label: "How it works", href: "/#how" },
  { label: "FAQ", href: "/#faq" },
  { label: "Support", href: "/contact" },
];

/** Beside the logo on desktop (3px up, level with its name), in the order of the home page. Phones and tablets have them in the ☰ menu. */
const BAR_LINKS: { label: string; href: string }[] = [
  { label: "Gifts", href: "/#products" },
  { label: "How it works", href: "/#how" },
  { label: "FAQ", href: "/#faq" },
];

function CartIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 4h2l2.4 11h11L21 8H6.2" />
      <circle cx="9.5" cy="19.5" r="1.5" />
      <circle cx="17" cy="19.5" r="1.5" />
    </svg>
  );
}

/** Little retro toy-box mark next to the Unboxd wordmark. */
export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2">
      {/* The logo tile, from the brand images: a closed box that opens when the box itself is hovered,
          not the name (public/brand/logo.webp and logo-open.webp, same tile, border and 2px shadow).
          The open box fades in on top of the closed one, which stays put so the tile never looks
          faded. Only opacity changes: neither image is resized or rotated, so both stay sharp. The
          44px canvas has 4px of room around the 36px tile, hence the -m-1. */}
      <span
        className="group/box relative inline-block h-11 w-11 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-105 active:scale-95"
      >
        <Image
          src="/brand/logo.svg"
          alt="Unboxd"
          width={44}
          height={44}
          priority
          className="absolute inset-0 h-11 w-11 group-hover/box:opacity-0 group-active/box:opacity-0"
        />
        <Image
          src="/brand/logo-open.svg"
          alt=""
          width={44}
          height={44}
          priority
          className="absolute inset-0 h-11 w-11 opacity-0 group-hover/box:opacity-100 group-active/box:opacity-100"
        />
      </span>
      <span className="font-display text-xl tracking-tight sm:text-[22px]">
        Un<span className="text-toy-red">boxd</span>
      </span>
    </span>
  );
}

const ICON_BUTTON =
  "toy-btn btn-no-tint grid h-9 w-9 place-items-center rounded-xl border-[1.5px] border-ink bg-white sm:h-10 sm:w-10";

/**
 * The menu, opened from ☰: a toy box that pops out of the top-right corner, with a cardboard lid,
 * the links as hanging tags, and the main button + Sign in at the bottom.
 */
function MenuBox({
  savedCount,
  onClose,
}: {
  savedCount: number;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
      />
      <div className="animate-box-pop absolute right-3 top-3 flex max-h-[calc(100dvh-24px)] w-[min(340px,calc(100vw-24px))] flex-col overflow-hidden rounded-3xl border-[1.5px] border-ink bg-cream">
        {/* The cardboard lid, taped shut down the middle. */}
        <div className="relative flex items-center justify-between border-b-[1.5px] border-ink bg-toy-cardboard px-4 py-3">
          <span
            aria-hidden
            className="absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-[#f3d9a8]/75"
          />
          <span className="relative font-display text-lg">Menu</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className={`relative ${ICON_BUTTON} h-9 w-9 font-display`}
          >
            ✕
          </button>
        </div>

        <nav
          aria-label="Menu"
          className="halftone-soft flex-1 overflow-y-auto px-5 py-5"
        >
          <ul className="space-y-3">
            {MENU_LINKS.map((l, i) => {
              const tilt = i % 2 ? "rotate-1" : "-rotate-1";
              const hole = (
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full border-[1.5px] border-ink bg-white"
                />
              );
              return (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    onClick={onClose}
                    className={`toy-btn inline-flex items-center gap-2 rounded-[4px_12px_12px_4px] border-[1.5px] border-ink bg-toy-yellow py-1.5 pl-2.5 pr-4 font-display text-[15px] ${tilt}`}
                  >
                    {hole}
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {savedCount > 0 ? (
            <Link
              href="/action-figure#my-figures"
              onClick={onClose}
              className="toy-btn mt-6 flex w-full items-center justify-between rounded-xl border-[1.5px] border-ink bg-white px-3.5 py-2.5 font-display text-sm"
            >
              <span>🖼️ My designs</span>
              <span className="rounded-full border-[1.5px] border-ink bg-toy-yellow px-2 py-0.5 font-sans text-xs font-black">
                {savedCount}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              className="mt-6 w-full rounded-xl border-[1.5px] border-dashed border-ink/50 bg-white/65 py-2 font-display text-sm text-ink/60"
            >
              🖼️ My designs
            </button>
          )}
        </nav>

        <div className="space-y-2.5 border-t-[1.5px] border-ink bg-white px-5 py-4">
          <Link
            href="/#products"
            onClick={onClose}
            className="toy-btn block rounded-xl border-[1.5px] border-ink bg-toy-red py-2.5 text-center font-display text-[15px] text-white"
          >
            Create your gift →
          </Link>
          <button
            type="button"
            className="block w-full py-1.5 text-center font-display text-sm underline-offset-4 hover:underline"
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}

/** Where the bar is: `away` once the visitor scrolls down, back as soon as they scroll up. */
function useBarPosition() {
  const [away, setAway] = useState(false);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      // Clamped, because phones bounce past both ends of the page.
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(maxY, 0));
      setAtTop(y <= 4);
      if (y <= 80) setAway(false);
      else if (Math.abs(y - lastY) < 6) return;
      else setAway(y > lastY);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return { away, atTop };
}

/**
 * Shared site header: Unboxd sticker logo on the left with the page links beside it on desktop, then Cart, Sign in, and ☰ menu on the right.
 * It slides out of the way on the way down and back in on the way up. The outer box keeps its space on
 * the page, and the menu stays outside the moving bar so it does not move with it.
 */
export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const saved = useSavedFigures();
  const { away, atTop } = useBarPosition();

  return (
    <div className="h-[72px] shrink-0 sm:h-[76px]">
      <div
        className={`fixed inset-x-0 top-0 z-40 border-b transition duration-300 ease-out has-[:focus-visible]:translate-y-0 motion-reduce:transition-none ${
          atTop ? "border-transparent" : "border-ink/15 bg-cream"
        } ${away && !open ? "-translate-y-full" : "translate-y-0"}`}
      >
        <header className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between gap-3 px-4 sm:h-[76px] sm:px-6">
          <Link href="/" aria-label="Unboxd home" className="shrink-0">
            <BrandMark />
          </Link>

          <nav aria-label="Home page sections" className="relative -top-[3px] ml-3.5 mr-auto hidden items-center gap-6 lg:flex">
            {BAR_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="py-2 text-[15px] font-bold text-ink/70 transition-colors duration-200 hover:text-ink"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Main" className="flex items-center gap-2">
            <button type="button" aria-label="Cart" className={ICON_BUTTON}>
              <CartIcon />
            </button>
            <button
              type="button"
              className="toy-btn btn-no-tint rounded-xl border-[1.5px] border-ink bg-toy-red px-3.5 py-1.5 font-display text-xs text-white sm:px-4 sm:py-2 sm:text-sm"
            >
              Sign in
            </button>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className={ICON_BUTTON}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                aria-hidden
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </nav>
        </header>
      </div>

      {open && (
        <MenuBox savedCount={saved.length} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}
