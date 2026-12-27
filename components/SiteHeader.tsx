"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type TouchEvent } from "react";
import { CircleHelp, CirclePlay, Headphones, Images, Menu, ShoppingBag, Tag, UserRound, X } from "lucide-react";
import { useSavedFigures } from "@/lib/myFigures";
import { productHref, SHOP_PRODUCTS } from "@/lib/shop";
import "./figure/Biscuit.css";
import "./SiteHeader.css";

const HELP_LINKS = [
  { label: "How it works", href: "/#how", Icon: CirclePlay },
  { label: "Pricing", href: "/#pricing", Icon: Tag },
  { label: "FAQ", href: "/#faq", Icon: CircleHelp },
  { label: "Support", href: "/contact", Icon: Headphones },
];

// Only an explicit link from another page should animate the destination.
let pendingHomeSection = "";

const ENTRANCE_MS = 350;

/**
 * A 10px rise that slows down, moving in whole screen pixels. In between pixels, browsers draw some titles
 * slightly off and they visibly shift into place when the movement ends.
 */
function riseKeyframes(): Keyframe[] {
  const steps = Math.round(10 * devicePixelRatio);
  const frames: Keyframe[] = [];
  for (let left = steps; left >= 0; left--) {
    const offset = left === steps ? 0 : 1 - ((left + 0.5) / steps) ** 0.7;
    frames.push({ offset, transform: `translateY(${left / devicePixelRatio}px)`, easing: "step-end" });
  }
  return [...frames, { offset: 1, transform: "translateY(0)" }];
}

function useSectionEntrance(home: boolean) {
  useLayoutEffect(() => {
    if (!home || !pendingHomeSection) return;
    // Let Next position the anchor before applying the small visual offset.
    const frame = requestAnimationFrame(() => {
      const id = pendingHomeSection;
      pendingHomeSection = "";
      if (location.hash !== `#${id}` || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const section = document.getElementById(id);
      section?.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: ENTRANCE_MS, easing: "cubic-bezier(.25, .6, .35, 1)" });
      section?.animate(riseKeyframes(), { duration: ENTRANCE_MS });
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

/** Little retro toy-box mark next to the Unboxd wordmark. */
export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2">
      <Image src="/brand/logo.svg" alt="Unboxd" width={44} height={44} className="h-11 w-11" />
      <span className="font-display text-xl tracking-tight sm:text-[22px]">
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
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cards = home ? document.getElementById("gift-cards") : null;
    let pinned = false;
    // A direct jump to FAQ can skip the cards entirely. Check their position
    // even then, accounting for the visible header on the way back up.
    const checkGifts = () => {
      if (!cards || !bar.current) return;
      const past = cards.getBoundingClientRect().bottom <= (pinned ? bar.current.offsetHeight : 0);
      if (past !== pinned) {
        pinned = past;
        setPastGifts(past);
      }
    };
    let lastY = window.scrollY;
    const onScroll = () => {
      checkGifts();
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
    const resize = cards && new ResizeObserver(checkGifts);
    resize?.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      resize?.disconnect();
    };
  }, [home]);

  // Next keeps a page's state while it is hidden. Start each visit without the Create a gift button;
  // the scroll check above brings it back when the page returns to a spot past the cards.
  useLayoutEffect(() => () => setPastGifts(false), []);

  return { bar, away, atTop, pastGifts };
}

function Count({ value }: { value: number }) {
  if (value <= 0) return null;
  return <span className="nav-count" aria-hidden>{value > 99 ? "99+" : value}</span>;
}

type Counts = { designs: number; cart: number };
type GiftAction = { visible: boolean; open: () => void };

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

function AccountLinks({ designs, cart, giftAction }: Counts & { giftAction?: GiftAction }) {
  return (
    <>
      <Link href="/my-designs" className="nav-designs"
        onNavigate={() => {
          if (window.location.pathname === "/my-designs") {
            document.getElementById("my-designs-title")?.focus({ preventScroll: true });
            window.scrollTo({ top: 0 });
          }
        }}
        aria-label={designs ? `My designs, ${designs} saved` : "My designs"}>
        <span className="nav-icon"><Images aria-hidden size={19} /><Count value={designs} /></span>
        My designs
      </Link>
      {giftAction && (
        <button type="button" className="nav-create" data-visible={giftAction.visible}
          aria-haspopup="dialog" aria-label="Create a gift" onClick={giftAction.open}>
          Create a gift <span aria-hidden>→</span>
        </button>
      )}
      <button type="button" className="nav-cart" disabled
        aria-label={cart ? `Cart, ${cart} ${cart === 1 ? "item" : "items"}` : "Cart"}>
        <span className="nav-icon"><ShoppingBag aria-hidden size={20} /><Count value={cart} /></span>
        <span className="nav-cart-label">Cart</span>
      </button>
      <button type="button" className="nav-sign-in" disabled>
        <UserRound aria-hidden size={18} /> Sign in
      </button>
    </>
  );
}

function MenuPanel({ id, counts, open }: { id: string; counts: Counts; open: boolean }) {
  return (
    <div id={id} className="nav-panel" data-open={open} tabIndex={-1}>
      <div className="nav-mobile-account"><AccountLinks {...counts} /></div>
      <p className="nav-title">Create a <span>gift</span></p>
      <div className="nav-gifts">
        {SHOP_PRODUCTS.map((product) => {
          // Keep the small images loaded between openings, including the cropped box.
          const art = (
            <Image src={`/home/product-${product.id}.webp`} alt="" width={112} height={112}
              loading="eager" decoding="sync" />
          );
          return (
            <SiteLink key={product.id} href={productHref(product)}>
              <span className={`nav-art ${product.tint}`}>
                {product.id === "action-figure" ? (
                  <span className="collector-biscuit" aria-hidden>{art}</span>
                ) : art}
              </span>
              {product.label}
            </SiteLink>
          );
        })}
      </div>
      <div className="nav-help">
        {HELP_LINKS.map(({ href, label, Icon }) => (
          <SiteLink key={href} href={href}>
            <Icon size={19} aria-hidden /> {label}
          </SiteLink>
        ))}
      </div>
    </div>
  );
}

/** The cart will supply its item quantity once ordering is connected. */
export default function SiteHeader({ cartCount = 0, onCreateGift }: { cartCount?: number; onCreateGift?: () => void }) {
  const saved = useSavedFigures();
  return <HeaderView counts={{ designs: saved?.length ?? 0, cart: cartCount }} onCreateGift={onCreateGift} />;
}

export function HeaderView({ counts, initiallyOpen = false, onCreateGift }: {
  counts: Counts;
  initiallyOpen?: boolean;
  onCreateGift?: () => void;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const { bar, away, atTop, pastGifts } = useBarPosition(!!onCreateGift);
  useSectionEntrance(!!onCreateGift);
  useInterruptibleGlide(!!onCreateGift);
  const giftAction = onCreateGift && { visible: pastGifts, open: onCreateGift };
  const toggle = useRef<HTMLButtonElement>(null);
  const toggleEvents = useMenuToggle(() => setOpen((value) => !value));
  const panelId = useId();
  const shade = useStillPage(open, panelId);
  const close = () => setOpen(false);
  const hidden = away && !open && !pastGifts;
  const barEdge = giftAction
    ? (!atTop && !hidden ? "shadow-[0_6px_20px_-8px_#3a240c28]" : "")
    : (atTop ? "border-b border-transparent" : "border-b border-ink/15");

  return (
    <div className="h-[72px] shrink-0 sm:h-[76px]">
      <div ref={shade} className="nav-shade" data-open={open} aria-hidden onClick={close} />
      <div
        ref={bar}
        className={`site-bar fixed inset-x-0 top-0 z-40 transition duration-300 ease-out has-[:focus-visible]:translate-y-0 motion-reduce:transition-none ${
          atTop ? "" : "bg-cream"
        } ${barEdge} ${hidden ? "-translate-y-full" : "translate-y-0"}`}
        onClick={(event) => {
          const target = event.target;
          if (!open || !(target instanceof Element) || toggle.current?.contains(target)) return;
          // Inside the panel only a menu action dismisses it. The rest of the header is outside.
          if (!target.closest(".nav-panel") || target.closest("a[href], button:enabled")) close();
        }}
        onKeyDown={(event) => {
          if (open && event.key === "Escape") {
            close();
            toggle.current?.focus();
          }
        }}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        <header className="mx-auto flex h-[72px] w-full max-w-6xl items-center gap-3 px-4 sm:h-[76px] sm:px-6">
          <Link href="/" aria-label="Unboxd home" className="shrink-0 lg:flex">
            <BrandMark />
          </Link>
          <nav aria-label="Main" className="site-nav">
            <div className="nav-desktop">
              <SiteLink className="nav-gifts-link" href="/#products">Gifts</SiteLink>
              <SiteLink className="nav-gifts-link" href="/#pricing">Pricing</SiteLink>
              <AccountLinks {...counts} giftAction={giftAction} />
            </div>
            <div className="nav-anchor">
              <button type="button" className="nav-toggle" ref={toggle}
                aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
                aria-controls={panelId} {...toggleEvents}>
                <Menu size={22} aria-hidden />
                <X size={19} aria-hidden />
              </button>
              <MenuPanel id={panelId} counts={counts} open={open} />
            </div>
          </nav>
        </header>
      </div>
    </div>
  );
}
