"use client";

import { useEffect, useId, useState, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, X } from "lucide-react";
import { GIFTS_LINK, SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";
import GiftDrawing from "./gifts/GiftDrawing";
import { Ink } from "./gifts/GiftView";
import { useHoldPage } from "./useHoldPage";
import "./figure/Biscuit.css";
import "./NewDesignPicker.css";

/** On the web's cards, and in the list on phones. */
const captions = {
  portrait: ["Go solo or bring the family.", "Digital, wall tile, framed print, pillow, mug, clothes, card"],
  storybook: ["Star in your own adventure.", "Digital book, printed book"],
  "action-figure": ["See yourself as a retro toy.", "Digital, sticker, card"],
};

function Choice({ product }: { product: ShopProduct }) {
  const [story, formats] = captions[product.id];
  return (
    <>
      <span className={`gift-picker-art ${product.tint}`}>
        {product.id === "action-figure" ? (
          <span className="collector-biscuit" aria-hidden />
        ) : (
          <Image src={`/home/product-${product.id}.webp`} alt="" fill loading="eager" sizes="(max-width: 767px) 100px, 260px" />
        )}
      </span>
      <span className="gift-picker-copy">
        <strong>{product.label}</strong>
        <span className="gift-wide">{story}</span>
        <span className="gift-small">{formats}</span>
        <span className="gift-picker-arrow gift-wide"><ArrowRight size={19} aria-hidden /></span>
      </span>
      <ChevronRight className="gift-small" size={20} aria-hidden />
    </>
  );
}

const Example = ({ white = false }) => (
  <Ink white={white}>{(filter) => <Image src="/gifts/example.webp" alt="" width={480} height={480} sizes="90px" className="size-full object-contain" style={{ filter }} />}</Ink>
);

export default function NewDesignPicker({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const [example, setExample] = useState<ShopProduct>();
  const titleId = useId();

  useHoldPage(dialog);

  useEffect(() => {
    if (process.env.NODE_ENV === "development" && location.pathname === "/my-designs" && new URLSearchParams(location.search).has("new-design") && !document.querySelector("dialog[open]")) {
      dialog.current?.toggleAttribute("data-review", window !== window.top);
      dialog.current?.showModal();
    }
  }, [dialog]);

  return (
    <dialog
      ref={dialog}
      className="gift-picker max-md:rounded-t-[30px]"
      aria-labelledby={titleId}
      onClose={() => setExample(undefined)}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="gift-picker-body max-md:px-5 max-md:pt-3.5">
        <div className="mb-1 flex items-center justify-between md:relative md:mb-[26px] md:min-h-[38px] md:justify-center">
          {/* Takes the focus when the window opens. Otherwise Safari puts a focus ring around the close button after a tap. */}
          <h2 id={titleId} tabIndex={-1} className="outline-none font-display text-[clamp(17px,5.4vw,21px)]/[1.18] tracking-[-.03em] md:text-[29px]/[1.18]">
            {example?.label ?? "What should we make?"}
          </h2>
          <button type="button" className="-mr-2.5 grid size-11 place-items-center md:absolute md:-top-2 md:-right-2 md:mr-0" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={23} aria-hidden />
          </button>
        </div>
        {example ? (
          // Temporary artwork until the product has its own creation page in SHOP_PRODUCTS.
          <div className="gift-picker-example">
            <Image src={`/home/product-${example.id}.webp`} width={360} height={360} alt={example.label} />
            <p>{example.blurb}</p>
            <button type="button" autoFocus onClick={() => {
              setExample(undefined);
              requestAnimationFrame(() => dialog.current?.querySelector<HTMLButtonElement>(`[data-product="${example.id}"]`)?.focus());
            }}>
              <ArrowLeft size={17} aria-hidden /> Back to gifts
            </button>
          </div>
        ) : (
          <div className="gift-picker-choices">
            {SHOP_PRODUCTS.map((product) => product.href ? (
              <Link key={product.id} className="gift-picker-choice" href={product.href}
                onNavigate={() => dialog.current?.close()}>
                <Choice product={product} />
              </Link>
            ) : (
              <button type="button" className="gift-picker-choice" key={product.id} data-product={product.id}
                onClick={() => setExample(product)}>
                <Choice product={product} />
              </button>
            ))}
            {/* The other way in: the gift first, then the photo. On the web it is as wide as the three together. */}
            <Link className="gift-picker-choice gift-picker-more" href={GIFTS_LINK.href} onNavigate={() => dialog.current?.close()}>
              <span className="gift-picker-art bg-toy-peach" aria-hidden>
                <span><GiftDrawing drawing="mug-inside" colour="Blue"><Example /></GiftDrawing></span>
                <span className="gift-wide"><GiftDrawing drawing="tee" colour="Black"><Example white /></GiftDrawing></span>
                <span className="gift-wide"><GiftDrawing drawing="bowl"><Example /></GiftDrawing></span>
              </span>
              <span className="gift-picker-copy">
                <strong>{GIFTS_LINK.label}</strong>
                <span>{GIFTS_LINK.blurb}</span>
              </span>
              <span className="gift-picker-arrow gift-wide"><ArrowRight size={19} aria-hidden /></span>
              <ChevronRight className="gift-small" size={20} aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </dialog>
  );
}
