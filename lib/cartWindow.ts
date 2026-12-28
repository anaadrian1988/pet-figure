import { backTo, pageKey } from "./backTo";

export const OPEN_CART = "unboxd:open-cart";

/**
 * Opens the cart over the page (components/CartWindow.tsx). Back closes it, so it takes its own place in the history.
 * `replace` uses the place of a window that has just closed, or Back would stop there first.
 */
export const openCart = (replace = false) => window.dispatchEvent(new CustomEvent(OPEN_CART, { detail: replace }));

/** Where in the visitor's history the cart was last open. */
let place: string | undefined;
export const rememberCart = () => { place = pageKey(); };

/**
 * Back to the cart that a gift was opened from. Opening the cart again would leave the gift behind it,
 * and closing the cart would return to the gift. False when there is no such cart.
 */
export const backToCart = () => backTo((page, key) => key === place || page.pathname === "/cart");
