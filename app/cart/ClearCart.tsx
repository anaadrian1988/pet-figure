"use client";

import { useEffect } from "react";
import { clearOrderedCart } from "@/lib/cart";

/** Empties the cart once per order, so opening the thank-you page again leaves a new cart alone. */
export default function ClearCart({ sessionId }: { sessionId: string }) {
  useEffect(() => clearOrderedCart(sessionId), [sessionId]);
  return null;
}
