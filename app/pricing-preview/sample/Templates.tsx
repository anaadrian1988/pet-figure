"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import GiftPricing, { looks } from "@/components/home/GiftPricing";
import { itemsFor } from "@/lib/catalogue";
import { formatPrice, GIFT_PRICE_PLACEHOLDER } from "@/lib/money";
import { CATALOGUE_PRICES } from "@/lib/prices";
import { SHOP_PRODUCTS } from "@/lib/shop";

const noGuess = Promise.resolve(null);

export default function Templates() {
  const all = useSearchParams().has("all");
  if (!all) return <main className="sample-pricing"><GiftPricing guess={noGuess} /></main>;

  return (
    <main className="sample-pricing sample-all">
      <h1>Gift <span>pricing</span></h1>
      <div className="price-sheets">
        {SHOP_PRODUCTS.map((product) => (
          <section className={`price-sheet sheet-${product.id}`} key={product.id}>
            <div className={`sheet-title ${product.tint}`}>
              <h2>{product.label}</h2>
              <div className="price-art">
                <Image src={`/home/product-${product.id}.webp`} alt="" width={420} height={420}
                  sizes="(max-width: 700px) 220px, 420px" />
              </div>
            </div>
            <dl className="price-items" aria-label="Prices">
              {itemsFor(product.id).map(({ id, name }) => {
                const [Icon, colour] = looks[id];
                const price = CATALOGUE_PRICES[id];
                return (
                  <div key={id}>
                    <dt><span className={`price-icon ${colour}`}><Icon aria-hidden /></span><span>{name}</span></dt>
                    <dd>{price ? formatPrice(price.usd, "usd", true) : GIFT_PRICE_PLACEHOLDER}</dd>
                  </div>
                );
              })}
            </dl>
            {product.id === "action-figure" && <p>Sticker and card include a free digital download.</p>}
          </section>
        ))}
      </div>
    </main>
  );
}
