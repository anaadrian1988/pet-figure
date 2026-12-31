"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronRight, CircleHelp, CirclePlay, Images, Menu, MessageCircle, Plus, ShoppingBag, Truck, UserRound, X } from "lucide-react";
import { fadeIn } from "@/lib/fadeIn";
import { countItems, useCart } from "@/lib/cart";
import { COUNTRIES } from "@/lib/countries";
import { openCart } from "@/lib/cartWindow";
import { openWindow } from "@/lib/giftWindow";
import { isReturn } from "@/lib/pageReturn";
import { countPortraits, usePortraits } from "@/lib/portraitCart";
import { useSavedFigures } from "@/lib/myFigures";
import { MAIN_LINKS } from "@/lib/shop";
import { useCountryOnce } from "@/lib/useCountry";
import { CountryWindow, type CountryWindowHandle } from "./CountryButton";
import FloatingButton from "./FloatingButton";
import NewDesignPicker from "./NewDesignPicker";
import "./SiteHeader.css";

const HELP_LINKS = [
  { label: "How it works", href: "/#how", Icon: CirclePlay },
  { label: "FAQ", href: "/#faq", Icon: CircleHelp },
  { label: "Support", href: "/contact", Icon: MessageCircle },
];

/** On the web these are in the top bar, and there is no menu. */
const barLink = "flex min-h-11 items-center whitespace-nowrap";

// Only an explicit link from another page should animate the destination.
let pendingHomeSection = "";

function useSectionEntrance(home: boolean) {
  useLayoutEffect(() => {
    if (!home || !pendingHomeSection) return;
    // Let Next position the anchor before the section fades in.
    const frame = requestAnimationFrame(() => {
      const id = pendingHomeSection;
      pendingHomeSection = "";
      if (location.hash === `#${id}`) fadeIn(document.getElementById(id));
    });
    return () => cancelAnimationFrame(frame);
  }, [home]);
}

const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];

/**
 * Lets the visitor take over while the homepage glides to a section. Chrome and Safari ignore their scrolling
 * until the glide ends, which feels like a stutter. Never blocks input, and only listens during a glide.
 */
function useInterruptibleGlide(home: boolean) {
  useEffect(() => {
    if (!home) return;
    let release = () => {};
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || !link.hash || link.origin + link.pathname !== location.origin + location.pathname) return;
      release();
      const stop = () => {
        release();
        window.scrollTo({ top: window.scrollY, behavior: "instant" });
      };
      // The last tiny movements of an earlier trackpad swipe, and pinch zoom, are not a new scroll.
      const onWheel = (wheel: WheelEvent) => { if (!wheel.ctrlKey && Math.abs(wheel.deltaY) >= 4) stop(); };
      const onTouch = (touch: globalThis.TouchEvent) => { if (touch.touches.length === 1) stop(); };
      const onKey = (key: KeyboardEvent) => { if (SCROLL_KEYS.includes(key.key)) stop(); };
      window.addEventListener("wheel", onWheel, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("keydown", onKey);
      // For browsers without scrollend.
      const timer = setTimeout(() => release(), 1500);
      release = () => {
        clearTimeout(timer);
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchmove", onTouch);
        window.removeEventListener("keydown", onKey);
        document.removeEventListener("scrollend", release);
      };
      document.addEventListener("scrollend", release);
    };
    document.addEventListener("click", onClick);
    return () => {
      release();
      document.removeEventListener("click", onClick);
    };
  }, [home]);
}

export function SiteLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={className} onNavigate={(event) => {
      pendingHomeSection = location.pathname !== "/" && href.startsWith("/#") ? href.slice(2) : "";
      // Next skips the scroll when the URL is already on the requested fragment.
      if (!location.hash || location.pathname + location.search + location.hash !== href) return;
      const section = document.getElementById(location.hash.slice(1));
      if (!section) return;
      event.preventDefault();
      section.scrollIntoView();
    }}>
      {children}
    </Link>
  );
}

/** Little retro toy-box mark next to the Unboxd wordmark. Drawn here, because as a file it came a moment after the page. The original is public/brand/logo.svg. */
export function BrandMark({ small }: { small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 120 120" fill="none" stroke="#111" strokeLinecap="round" aria-hidden className={`size-11 ${small ? "max-md:size-[30px]" : ""}`}>
        <rect x="16.5" y="18" width="93" height="93" rx="31" fill="#111" stroke="none" />
        <rect x="12.5" y="13.5" width="93" height="93" rx="31" fill="#fed000" strokeWidth="6.5" />
        <path d="M59.5 31.5l28 14v32l-28 14-28-14v-32z" fill="#f8f3e7" strokeWidth="6.2" strokeLinejoin="round" />
        <path d="M31.5 45.5l28 14M87.5 45.5l-28 14M59.5 31.5v60" strokeWidth="5.8" />
        <path d="M44.5 38l30 14" stroke="#ea252c" strokeWidth="8.2" />
      </svg>
      <span className={`font-display text-xl tracking-tight sm:text-[22px] ${small ? "max-md:text-[18px]" : ""}`}>
        Un<span className="text-toy-red">boxd</span>
      </span>
    </span>
  );
}

/** Where the bar is: `away` once the visitor scrolls down, back as soon as they scroll up. */
function useBarPosition(home: boolean) {
  const [away, setAway] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [pastGifts, setPastGifts] = useState(false);
  // The floating Create a gift waits until no other one is in sight. Next keeps this while the page is hidden.
  const [alone, setAlone] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cards = home ? document.getElementById("gift-cards") : null;
    // The footer too: the floating button would lie over its links.
    const others = [...bar.current?.closest("main")?.querySelectorAll("[data-create], footer") ?? []];
    let pinned = false;
    // A direct jump to FAQ can skip the cards entirely. Check their position
    // even then, accounting for the visible header on the way back up.
    const checkGifts = () => {
      if (!cards || !bar.current) return;
      const past = cards.getBoundingClientRect().bottom <= (pinned ? bar.current.offsetHeight : 0);
      pinned = past;
      setPastGifts(past);
      const height = bar.current.offsetHeight;
      setAlone(!others.some((other) => {
        const { top, bottom } = other.getBoundingClientRect();
        return bottom > height && top < window.innerHeight;
      }));
    };
    let lastY = window.scrollY;
    const onScroll = () => {
      checkGifts();
      // Clamped, because phones bounce past both ends of the page.
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(maxY, 0));
      setAtTop(y <= 4);
      if (isReturn()) lastY = y; // The browser moved the page, not the visitor: leave the bar as it was.
      else if (y <= 80) setAway(false);
      else if (Math.abs(y - lastY) < 6) return;
      else setAway(y > lastY);
      lastY = y;
    };
    // On a return the page is still at its top here, for a moment.
    if (isReturn()) requestAnimationFrame(onScroll);
    else onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const resize = cards && new ResizeObserver(checkGifts);
    resize?.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      resize?.disconnect();
    };
  }, [home]);

  // Next keeps a page's state while it is hidden. The bar is there on every visit, also when it was away on leaving:
  // the page before this one shows it too, so nothing at the top comes or goes.
  useLayoutEffect(() => () => setAway(false), []);

  return { bar, away, atTop, pastGifts, alone };
}

type Counts = { designs: number; cart: number };
const shown = (count: number) => (count > 99 ? "99+" : count);

/** A tap that stops momentum scrolling can end without a browser click. */
function useMenuToggle(toggle: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const touchHandled = useRef(false);

  function checkMovement(event: TouchEvent<HTMLButtonElement>) {
    const point = event.changedTouches[0];
    if (!start.current || !point || event.touches.length > 1 ||
        Math.hypot(point.clientX - start.current.x, point.clientY - start.current.y) > 10) {
      start.current = null;
    }
  }

  return {
    onPointerDown() { touchHandled.current = false; },
    onTouchStart(event: TouchEvent<HTMLButtonElement>) {
      const point = event.touches[0];
      start.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
    },
    onTouchMove: checkMovement,
    onTouchCancel() { start.current = null; },
    onTouchEnd(event: TouchEvent<HTMLButtonElement>) {
      checkMovement(event);
      if (!start.current || event.touches.length) return;
      start.current = null;
      touchHandled.current = true;
      if (event.cancelable) event.preventDefault();
      toggle();
    },
    onClick(event: React.MouseEvent<HTMLButtonElement>) {
      // Some browsers still send a compatibility click. Keep keyboard activation.
      if (!touchHandled.current || event.detail === 0) toggle();
      touchHandled.current = false;
    },
  };
}

/**
 * Keep the page still while the menu is open. Hiding the page's overflow instead would remove the
 * desktop scrollbar and leave a bright strip beside the shade.
 */
function useStillPage(open: boolean, panelId: string) {
  const shade = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    // iOS places the shade by scroll position (see SiteHeader.css).
    const place = () => shade.current?.style.setProperty("--page-y", `${window.scrollY}px`);
    place();
    const hold = (event: globalThis.TouchEvent | WheelEvent) => {
      // A window opened from the menu holds the page itself.
      if (event.target instanceof Element && event.target.closest("dialog")) return;
      // Zooming stays available.
      if ("touches" in event ? event.touches.length > 1 : event.ctrlKey) return;
      const panel = document.getElementById(panelId);
      // A panel taller than a small screen still scrolls by itself.
      if (panel && panel.scrollHeight > panel.clientHeight && panel.contains(event.target as Node)) return;
      if (event.cancelable) event.preventDefault();
    };
    document.addEventListener("touchmove", hold, { passive: false });
    document.addEventListener("wheel", hold, { passive: false });
    window.addEventListener("scroll", place, { passive: true });
    return () => {
      window.removeEventListener("scroll", place);
      document.removeEventListener("touchmove", hold);
      document.removeEventListener("wheel", hold);
    };
  }, [open, panelId]);
  return shade;
}

/** In the top bar on every screen, so it is never behind the menu. */
function CartLink({ cart }: { cart: number }) {
  return (
    <Link href="/cart" prefetch={false} data-window className="grid size-11 shrink-0 place-items-center lg:-mr-2.5"
      onNavigate={(event) => {
        if (window.location.pathname === "/cart") return;
        event.preventDefault();
        openCart();
      }}
      aria-label={cart ? `Cart, ${cart} ${cart === 1 ? "item" : "items"}` : "Cart"}>
      <span className="relative">
        <ShoppingBag aria-hidden size={22} />
        {cart > 0 && (
          <span aria-hidden className="absolute -top-2 left-[calc(100%-7px)] grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[11px]/none font-extrabold tracking-normal text-white">
            {shown(cart)}
          </span>
        )}
      </span>
    </Link>
  );
}

function DesignsLink({ designs, className, children }: { designs: number; className: string; children: React.ReactNode }) {
  return (
    <Link href="/my-designs" className={className}
      onNavigate={() => {
        if (window.location.pathname === "/my-designs") {
          document.getElementById("my-designs-title")?.focus({ preventScroll: true });
          window.scrollTo({ top: 0 });
        }
      }}
      aria-label={designs ? `My designs, ${designs} saved` : "My designs"}>
      {children}
    </Link>
  );
}

// Lower on short screens, so the whole menu fits without scrolling.
const row = "-mx-3 flex min-h-[clamp(44px,7.2svh,58px)] w-[calc(100%+24px)] items-center gap-4 rounded-[14px] px-3 text-left text-[17px] font-bold enabled:hover:bg-white [a&]:hover:bg-white";

function MenuPanel({ id, designs, open, country, onCreateGift, onCountry }: {
  id: string; designs: number; open: boolean;
  country: ReturnType<typeof useCountryOnce>;
  onCreateGift: (event: React.MouseEvent) => void; onCountry: () => void;
}) {
  return (
    <div id={id} className="nav-panel lg:hidden" data-open={open} tabIndex={-1} suppressHydrationWarning>
      <ul>
        <li><button type="button" aria-haspopup="dialog" className={row} onClick={onCreateGift}><Plus size={21} aria-hidden /> Create a gift</button></li>
        <li>
          <DesignsLink designs={designs} className={row}>
            <Images size={21} aria-hidden /> My designs
            {designs > 0 && <span className="ml-auto text-[15px] font-semibold text-ink/65">{shown(designs)}</span>}
          </DesignsLink>
        </li>
        <li><button type="button" className={row} disabled><UserRound size={21} aria-hidden /> Sign in</button></li>
      </ul>
      <ul className="mt-2.5 border-t border-ink/10 pt-2.5">
        {HELP_LINKS.map(({ href, label, Icon }) => (
          <li key={href}><SiteLink href={href} className={row}><Icon size={21} aria-hidden /> {label}</SiteLink></li>
        ))}
      </ul>
      <div className="mt-auto pt-5">
        <button type="button" aria-haspopup="dialog" onClick={onCountry}
          className="flex min-h-14 w-full items-center gap-3 rounded-full bg-white px-[18px] py-2 text-left text-[15px]/[1.25] font-bold shadow-[inset_0_0_0_1px_#1414141a] hover:bg-white-hover">
          <Truck size={20} className="shrink-0" aria-hidden />
          <span className="flex-1">{country.country ? `Deliver to ${COUNTRIES[country.country]}` : country.known ? "Choose a country" : "Deliver to"}</span>
          <ChevronRight size={17} className="shrink-0" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** `back` is the way out: an arrow on the steps of making a gift, an X on My designs. Phones show it in place of the menu, with a lower bar. */
export default function SiteHeader({ onCreateGift, back }: { onCreateGift?: () => void; back?: React.ReactNode }) {
  const saved = useSavedFigures();
  const cart = useCart();
  const portraits = usePortraits();
  return <HeaderView counts={{ designs: saved?.length ?? 0, cart: countItems(cart ?? []) + countPortraits(portraits ?? []) }} onCreateGift={onCreateGift} back={back} />;
}

export function HeaderView({ counts, initiallyOpen = false, onCreateGift, back }: {
  counts: Counts;
  initiallyOpen?: boolean;
  onCreateGift?: () => void;
  back?: React.ReactNode;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const { bar, away, atTop, pastGifts, alone } = useBarPosition(!!onCreateGift);
  useSectionEntrance(!!onCreateGift);
  useInterruptibleGlide(!!onCreateGift);
  const toggle = useRef<HTMLButtonElement>(null);
  const toggleEvents = useMenuToggle(() => setOpen((value) => !value));
  const panelId = useId();
  const shade = useStillPage(open, panelId);
  const close = () => setOpen(false);
  const gifts = useRef<HTMLDialogElement>(null);
  const createGift = onCreateGift ?? (() => openWindow(gifts.current));
  const countries = useRef<CountryWindowHandle>(null);
  const country = useCountryOnce(open);
  // Take over from EarlyMenu, keeping the menu open if the visitor clicked before this code had loaded.
  useLayoutEffect(() => {
    const button = toggle.current;
    if (!button) return;
    if (!button.dataset.ready && button.getAttribute("aria-expanded") === "true") setOpen(true);
    button.dataset.ready = "true";
  }, []);
  // The web has its links in the bar and no menu, so turning a tablet on its side puts the menu away.
  useEffect(() => {
    if (!open) return;
    const web = window.matchMedia("(min-width: 1024px)");
    const putAway = () => setOpen(false);
    web.addEventListener("change", putAway);
    return () => web.removeEventListener("change", putAway);
  }, [open]);
  const hidden = away && !open && !pastGifts;
  const barEdge = onCreateGift
    ? (!atTop && !hidden ? "shadow-[0_6px_20px_-8px_#3a240c28]" : "")
    : (atTop ? "border-b border-transparent" : "border-b border-ink/15");

  return (
    <div className={`site-header h-[72px] shrink-0 sm:h-[76px] ${back ? "max-md:h-[58px]" : ""}`}>
      <div ref={shade} className="nav-shade lg:hidden" data-open={open} aria-hidden onClick={close} suppressHydrationWarning />
      <div
        ref={bar}
        className={`site-bar fixed inset-x-0 top-0 z-40 transition duration-300 in-data-returned:transition-none ease-out has-[:focus-visible]:translate-y-0 motion-reduce:transition-none ${
          atTop ? "" : "bg-cream"
        } ${barEdge} ${hidden ? "-translate-y-full" : "translate-y-0"}`}
        onClick={(event) => {
          const target = event.target;
          if (!open || !(target instanceof Element) || toggle.current?.contains(target)) return;
          // Inside the panel only a link dismisses it. The rest of the header is outside.
          if (!target.closest(".nav-panel") || target.closest("a[href]")) close();
        }}
        onKeyDown={(event) => {
          if (open && event.key === "Escape") {
            close();
            toggle.current?.focus();
          }
        }}
        onBlur={(event) => {
          // The country window opens over the menu, which stays to show the new choice.
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && !event.relatedTarget.closest("dialog")) close();
        }}
      >
        <header className={`mx-auto flex h-[72px] w-full max-w-6xl items-center gap-3 px-4 sm:h-[76px] sm:px-6 ${
          back ? "max-md:grid max-md:h-[58px] max-md:grid-cols-[44px_1fr_44px] max-md:gap-0 max-md:px-2" : ""}`}>
          {back && <div className="md:hidden">{back}</div>}
          <Link href="/" aria-label="Unboxd home" className={`flex shrink-0 ${back ? "max-md:justify-self-center" : ""}`}>
            <BrandMark small={!!back} />
          </Link>
          <nav aria-label="Main" className="flex flex-1 items-center justify-end gap-1.5 text-[15px] font-bold tracking-[-.02em] sm:gap-4 lg:gap-6">
            <div className="mr-auto ml-6 flex gap-6 max-lg:hidden">
              {MAIN_LINKS.map(({ href, label }) => <SiteLink key={href} href={href} className={barLink}>{label}</SiteLink>)}
            </div>
            <DesignsLink designs={counts.designs} className={`${barLink} max-lg:hidden`}>My designs</DesignsLink>
            <button type="button" className={`${barLink} pointer-events-none max-lg:hidden`} disabled>Sign in</button>
            <CartLink cart={counts.cart} />
            <button type="button" className={`nav-toggle -mr-2.5 lg:hidden ${back ? "max-md:hidden" : ""}`} ref={toggle}
              aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
              aria-controls={panelId} {...toggleEvents} suppressHydrationWarning>
              <Menu size={23} aria-hidden />
              <X size={23} aria-hidden />
            </button>
            <MenuPanel id={panelId} designs={counts.designs} open={open} country={country}
              onCreateGift={(event) => {
                close();
                // With a keyboard, closing the window comes back to the menu button. The menu itself is gone by then.
                if (event.detail === 0) toggle.current?.focus();
                createGift();
              }}
              onCountry={() => countries.current?.open()} />
          </nav>
        </header>
      </div>
      {/* The homepage's Create a gift, wherever the page shows no other one. */}
      {onCreateGift && <FloatingButton visible={alone} onClick={onCreateGift}>Create a gift</FloatingButton>}
      {/* Outside the bar, so they stay open and in view when the menu goes away. */}
      {!onCreateGift && <NewDesignPicker dialog={gifts} />}
      <CountryWindow ref={countries} country={country.country} />
    </div>
  );
}
