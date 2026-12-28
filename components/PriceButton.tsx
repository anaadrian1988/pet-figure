import type { ComponentProps } from "react";

/** The one red button of a gift: what it does on the left, the price on the right. */
export default function PriceButton({ price, children, ...button }: ComponentProps<"button"> & { price?: string }) {
  return (
    <button type="button" {...button} className={`photo-button rounded-full px-6 disabled:opacity-50 max-[379px]:text-[14px] ${price ? "justify-between" : ""}`}>
      <span>{children}</span>
      {price && <span className="font-sans text-[18px] font-extrabold tabular-nums">{price}</span>}
    </button>
  );
}
