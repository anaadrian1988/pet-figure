import type { ReactNode } from "react";
import type { FigureFormat } from "@/lib/shop";
import "./FigureProduct.css";

/** Sticker and card scenes are placeholders. See docs/figure-artwork.md.
 * Always keep the buyer's artwork as the shared foreground across the three formats. */
export default function FigureProduct({ format, children }: { format: FigureFormat; children: ReactNode }) {
  switch (format) {
    case "Digital":
      return <div className="mock-digital">{children}</div>;
    case "Sticker":
      return <div className="sample-notebook"><div className="sample-sticker">{children}</div></div>;
    case "Card":
      return <div className="sample-card">{children}<span>One of a kind</span></div>;
  }
}
