"use client";

import Image from "next/image";
import { useState } from "react";
import {
  BookOpen, Coffee, Download, Frame, Mail, RectangleHorizontal, Shirt,
  Sticker, Tablet, type LucideIcon,
} from "lucide-react";
import { SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";
import "./GiftPricing.css";

type Format = { name: string; icon: LucideIcon; colour: string; note?: string };
const download = { name: "Digital download", icon: Download, colour: "sky" };
const card = { name: "Greeting card", icon: Mail, colour: "peach" };
const bundle = "Includes the digital download";

const formats: Record<ShopProduct["id"], Format[]> = {
  "action-figure": [
    { ...download, note: "PNG file" },
    { name: "Sticker", icon: Sticker, colour: "mint", note: bundle },
    { ...card, note: bundle },
  ],
  portrait: [
    download,
    { name: "Wall print", icon: Frame, colour: "lavender" },
    { name: "Mug", icon: Coffee, colour: "yellow" },
    { name: "Apparel", icon: Shirt, colour: "mint" },
    { name: "Pillow", icon: RectangleHorizontal, colour: "lavender" },
    card,
  ],
  storybook: [
    { name: "Digital storybook", icon: Tablet, colour: "lavender" },
    { name: "Printed storybook", icon: BookOpen, colour: "mint" },
  ],
};

// A little softer than the product tints, so the picture blends into the white card.
const backdrops: Record<ShopProduct["id"], string> = {
  portrait: "bg-[#e3d7f7]",
  storybook: "bg-[#d3eee0]",
  "action-figure": "bg-[#d0e7f6]",
};

export function Prices({ id, placeholder, notes }: { id: ShopProduct["id"]; placeholder: string; notes?: boolean }) {
  return (
    <dl className="price-items" aria-label="Prices">
      {formats[id].map(({ name, icon: Icon, colour, note }) => (
        <div key={name}>
          <dt><span className={`price-icon price-${colour}`}><Icon aria-hidden /></span>
            <span>{name}{notes && note && <small>{note}</small>}</span>
          </dt>
          <dd>{placeholder}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PriceArt({ product, className = product.tint }: { product: ShopProduct; className?: string }) {
  return (
    <div className={`price-art ${className}`}>
      <Image src={`/home/product-${product.id}.webp`} alt="" width={420} height={420}
        sizes="(max-width: 700px) 220px, 420px" />
    </div>
  );
}

export default function GiftPricing({ placeholder }: { placeholder: string }) {
  const [selected, select] = useState<ShopProduct>(() => SHOP_PRODUCTS.find(({ id }) => id === "portrait")!);
  return (
    <div className="gift-pricing">
      <h2 id="gift-pricing-title">Gift <span>pricing</span></h2>
      <div className="price-switch" role="group" aria-label="Gift type">
        {SHOP_PRODUCTS.map((product) => (
          <button key={product.id} type="button" aria-pressed={selected.id === product.id}
            onClick={() => select(product)}>{product.label}</button>
        ))}
      </div>
      <section className="price-spotlight" data-gift={selected.id} aria-live="polite" aria-atomic="true">
        <PriceArt product={selected} className={backdrops[selected.id]} />
        <div className="price-list">
          <h3>{selected.label}</h3>
          <p>{selected.blurb}</p>
          <Prices id={selected.id} placeholder={placeholder} notes />
        </div>
      </section>
      <p className="price-disclaimer">Prices shown are placeholders.</p>
    </div>
  );
}
