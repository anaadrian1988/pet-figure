"use client";

import { useSearchParams } from "next/navigation";
import GiftPricing, { PriceArt, Prices } from "@/components/home/GiftPricing";
import { SHOP_PRODUCTS } from "@/lib/shop";

export default function Templates({ placeholder }: { placeholder: string }) {
  const all = useSearchParams().has("all");
  if (!all) return <main className="sample-pricing"><GiftPricing placeholder={placeholder} /></main>;

  return (
    <main className="sample-pricing gift-pricing">
      <h1>Gift <span>pricing</span></h1>
      <div className="price-sheets">
        {SHOP_PRODUCTS.map((product) => (
          <section className={`price-sheet sheet-${product.id}`} key={product.id}>
            <div className={`sheet-title ${product.tint}`}>
              <h2>{product.label}</h2>
              <PriceArt product={product} className="bg-transparent" />
            </div>
            <Prices id={product.id} placeholder={placeholder} />
            {product.id === "action-figure" && <p>Sticker and card include a free digital download.</p>}
          </section>
        ))}
      </div>
    </main>
  );
}
