"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { X } from "lucide-react";
import type { Products } from "@/app/cart/CartContents";
import { OPEN_CART, rememberCart } from "@/lib/cartWindow";
import { useCountryOnce } from "@/lib/useCountry";
import { clickedLegalPage } from "./legal/clickedLegalPage";
import { useHoldPage } from "./useHoldPage";
import "./CartWindow.css";

const CartContents = dynamic(() => import("@/app/cart/CartContents"));

/**
 * The cart, over whatever page the visitor is on (see openCart). It has its own step in the browser's history,
 * marked `cart`: Back closes it, and coming Back from a gift that was opened in the cart shows the cart again.
 */
export default function CartWindow({ products }: { products: Products }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);
  /** Counts the openings, so each one starts fresh. */
  const [visit, setVisit] = useState(0);
  const { country, known } = useCountryOnce(open);
  useHoldPage(dialog);

  useEffect(() => {
    const show = () => {
      if (!dialog.current || dialog.current.open) return;
      rememberCart();
      setOpen(true);
      setVisit((count) => count + 1);
      dialog.current.returnValue = "";
      dialog.current.showModal();
      // Otherwise Safari puts a focus ring around the close button after a tap.
      title.current?.focus();
    };
    const onOpen = (event: Event) => {
      if (dialog.current?.open) return;
      window.history[(event as CustomEvent<boolean>).detail ? "replaceState" : "pushState"]({ cart: true }, "");
      show();
    };
    const followHistory = () => {
      if (window.history.state?.cart) show();
      else dialog.current?.close();
    };
    // Back from the payment page can bring the page as it was left, with the checkout still opening.
    const onReturn = (event: PageTransitionEvent) => { if (event.persisted) setVisit((count) => count + 1); };

    if (window.history.state?.cart) show(); // the page was refreshed with the cart open
    window.addEventListener(OPEN_CART, onOpen);
    window.addEventListener("popstate", followHistory);
    window.addEventListener("pageshow", onReturn);
    return () => {
      window.removeEventListener(OPEN_CART, onOpen);
      window.removeEventListener("popstate", followHistory);
      window.removeEventListener("pageshow", onReturn);
    };
  }, []);

  return (
    <dialog ref={dialog} className="cart-window" aria-labelledby="cart-title"
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;
        setOpen(false);
        // A window opened from the cart goes with it.
        event.currentTarget.querySelectorAll("dialog").forEach((window) => window.close());
        if (event.currentTarget.returnValue !== "left" && window.history.state?.cart) window.history.back();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) return event.currentTarget.close();
        // Following a link leaves the cart. Its step in the history stays, to come back to. A legal text opens on top of it.
        const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
        if (link && !clickedLegalPage(event.nativeEvent) && !link.target && !event.metaKey && !event.ctrlKey && !event.shiftKey) event.currentTarget.close("left");
      }}>
      <div className="flex flex-none items-center justify-between px-5 pt-3 pb-1 sm:px-[30px] sm:pt-5">
        <h2 ref={title} tabIndex={-1} id="cart-title" className="font-display text-[20px]/[1.2] tracking-[-.02em] outline-none sm:text-[22px]/[1.2]">Your cart</h2>
        <button type="button" aria-label="Close cart" className="-mr-2.5 grid size-11 place-items-center" onClick={() => dialog.current?.close()}>
          <X size={23} aria-hidden />
        </button>
      </div>
      {visit > 0 && <CartContents key={visit} products={products} guess={country} known={known} />}
    </dialog>
  );
}
