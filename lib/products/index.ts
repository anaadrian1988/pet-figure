import "server-only";
import { digitalCard } from "./digitalCard";
import type { Product } from "./types";

export type { PreparedFile, PrepareInput, Price, Product } from "./types";

/** Everything we sell. To add a product, create a file next to digitalCard.ts and list it here. */
export const PRODUCTS: readonly Product[] = [digitalCard];

/** The product every design is sold as today (one design = one product for now). */
export const DEFAULT_PRODUCT_ID = digitalCard.id;

export function getProduct(id: string = DEFAULT_PRODUCT_ID): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
