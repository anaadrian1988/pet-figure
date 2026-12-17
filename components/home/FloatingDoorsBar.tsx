"use client";

import { useEffect, useState } from "react";

type Cta = { label?: string; href?: string };

/** The main red button ("Create your gift" by default), used both in the hero and in the floating bottom bar. */
export function DoorsCtaControl({
  floating = false,
  tabIndex = 0,
  label = "Create your gift →",
  href = "#products",
}: Cta & { floating?: boolean; tabIndex?: number }) {
  // Soft shadow only while it floats over the page. The thick black edge is for the top bar and social icons.
  const shadow = floating ? "shadow-[0_10px_24px_rgba(20,20,20,0.22)]" : "";
  return (
    <div className="mx-auto flex w-full max-w-[480px] justify-center md:w-auto md:max-w-none">
      <a
        href={href}
        tabIndex={tabIndex}
        className={`btn-tint inline-flex w-full items-center justify-center rounded-2xl border-[0.5px] border-ink/15 bg-toy-red px-8 py-3.5 font-display text-base text-white md:w-auto md:px-11 md:text-lg ${shadow}`}
      >
        {label}
      </a>
    </div>
  );
}

/**
 * Shows the main button pinned to the bottom once the element `watchId` has scrolled away, until
 * the footer. The home page watches its hero button; product pages pass their own.
 */
export default function FloatingDoorsBar({ watchId = "hero-doors", ...cta }: Cta & { watchId?: string }) {
  const [heroScrolledPast, setHeroScrolledPast] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const heroEl = document.getElementById(watchId);
    const footerEl = document.querySelector("footer");
    if (!heroEl) return;

    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        setHeroScrolledPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );
    heroObserver.observe(heroEl);

    let footerObserver: IntersectionObserver | null = null;
    if (footerEl) {
      footerObserver = new IntersectionObserver(
        ([entry]) => {
          setFooterVisible(entry.isIntersecting);
        },
        { rootMargin: "0px 0px 70px 0px", threshold: 0 },
      );
      footerObserver.observe(footerEl);
    }

    return () => {
      heroObserver.disconnect();
      footerObserver?.disconnect();
    };
  }, [watchId]);

  const show = heroScrolledPast && !footerVisible;

  return (
    <>
      <div
        aria-hidden={!show}
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-2 transition-opacity duration-150 ${
          show ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className={`w-full md:w-auto ${show ? "pointer-events-auto" : "pointer-events-none"}`}>
          <DoorsCtaControl {...cta} floating tabIndex={show ? 0 : -1} />
        </div>
      </div>
    </>
  );
}
