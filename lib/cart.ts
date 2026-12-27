import { browserStore } from "./browserStore";
import { MAX_QUANTITY } from "./money";
import { isPrintFormat, type PrintFormat } from "./shop";

export type { PrintFormat };

/** One design as one product. The name and picture are a copy, so the cart opens at once; the cart page refreshes them. */
export type CartItem = { id: string; format: PrintFormat; quantity: number; name: string; previewUrl: string };

const isItem = (item: unknown): item is CartItem => {
  const { id, format, quantity, name, previewUrl } = (item ?? {}) as Partial<CartItem>;
  return typeof id === "string" && typeof name === "string" && typeof previewUrl === "string" &&
    isPrintFormat(format) && Number.isInteger(quantity) && quantity! > 0 && quantity! <= MAX_QUANTITY;
};

const EMPTY: CartItem[] = [];
const store = browserStore<CartItem[]>("unboxd:cart:v1", EMPTY, (stored) => (Array.isArray(stored) ? stored.filter(isItem) : EMPTY));

/** null until the page is ready in the browser. */
export const useCart = store.useValue;
export const countItems = (items: readonly CartItem[]) => items.reduce((sum, item) => sum + item.quantity, 0);

const same = (a: Pick<CartItem, "id" | "format">, b: Pick<CartItem, "id" | "format">) => a.id === b.id && a.format === b.format;

/** Adds to the quantity when this design is already in the cart as this product. */
export function addToCart(item: CartItem) {
  const items = store.read();
  const known = items.find((other) => same(other, item));
  store.write(known
    ? items.map((other) => other === known ? { ...item, quantity: Math.min(known.quantity + item.quantity, MAX_QUANTITY) } : other)
    : [...items, item]);
}

/** A quantity of 0 removes the item. */
export function setQuantity(item: CartItem, quantity: number) {
  store.write(store.read().flatMap((other) => !same(other, item) ? [other] : quantity > 0 ? [{ ...other, quantity }] : []));
}

/** Bring names and pictures up to date, and drop designs that no longer exist. Returns how many were dropped. */
export function refreshCart(checked: readonly string[], designs: ReadonlyMap<string, Pick<CartItem, "name" | "previewUrl">>) {
  const before = store.read();
  const after = before.flatMap((item) => {
    const design = designs.get(item.id);
    return design ? [{ ...item, ...design }] : checked.includes(item.id) ? [] : [item];
  });
  if (JSON.stringify(after) !== JSON.stringify(before)) store.write(after);
  return before.length - after.length;
}

/** Empty the cart after it was paid for. Each order does this once. */
const lastOrder = browserStore<string>("unboxd:last-order:v1", "", (stored) => (typeof stored === "string" ? stored : ""));
export function clearOrderedCart(sessionId: string) {
  if (lastOrder.read() === sessionId) return;
  lastOrder.write(sessionId);
  store.write(EMPTY);
}
