"use client";

import { useEffect, useState, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, X } from "lucide-react";
import { SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";
import "./figure/Biscuit.css";
import "./NewDesignPicker.css";

const captions = {
  portrait: ["Go solo or bring the family.", "Digital, prints & more"],
  storybook: ["Star in your own adventure.", "Digital or printed book"],
  "action-figure": ["See yourself as a retro toy.", "Digital, sticker or card"],
};

function Choice({ product }: { product: ShopProduct }) {
  const [story, formats] = captions[product.id];
  return (
    <>
      <span className={`gift-picker-art ${product.tint}`}>
        {product.id === "action-figure" ? (
          <span className="collector-biscuit" aria-hidden />
        ) : (
          <Image src={`/home/product-${product.id}.webp`} alt="" fill loading="eager" sizes="(max-width: 767px) 85px, 260px" />
        )}
      </span>
      <span className="gift-picker-copy">
        <strong>{product.label}</strong>
        <span className="gift-wide">{story}</span>
        <span className="gift-small">{formats}</span>
        <span className="gift-picker-arrow gift-wide"><ArrowRight size={19} aria-hidden /></span>
      </span>
      <ChevronRight className="gift-small" size={18} aria-hidden />
    </>
  );
}

export default function NewDesignPicker({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const [example, setExample] = useState<ShopProduct>();

  useEffect(() => {
    const picker = dialog.current;
    if (!picker) return;
    // Keep the desktop scrollbar in place. The native backdrop targets the
    // dialog itself, while the contents of a tall dialog can still scroll.
    const holdPage = (event: WheelEvent | TouchEvent) => {
      if ("touches" in event ? event.touches.length > 1 : event.ctrlKey) return;
      if (event.target !== picker && picker.contains(event.target as Node) && picker.scrollHeight > picker.clientHeight) return;
      if (event.cancelable) event.preventDefault();
    };
    const release = () => {
      document.removeEventListener("wheel", holdPage);
      document.removeEventListener("touchmove", holdPage);
    };
    const sync = () => {
      if (!picker.open) return release();
      document.addEventListener("wheel", holdPage, { passive: false });
      document.addEventListener("touchmove", holdPage, { passive: false });
    };
    const observer = new MutationObserver(sync);
    observer.observe(picker, { attributeFilter: ["open"] });
    sync();
    return () => {
      observer.disconnect();
      release();
    };
  }, [dialog]);

  useEffect(() => {
    if (process.env.NODE_ENV === "development" && location.pathname === "/my-designs" && new URLSearchParams(location.search).has("new-design")) {
      dialog.current?.toggleAttribute("data-review", window !== window.top);
      dialog.current?.showModal();
    }
  }, [dialog]);

  return (
    <dialog
      ref={dialog}
      className="gift-picker"
      aria-labelledby="gift-picker-title"
      onClose={() => setExample(undefined)}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="gift-picker-body">
        <div className="gift-picker-header">
          <h2 id="gift-picker-title">
            {example ? <>{example.label} <span>preview</span></> : (
              <>
                <span className="gift-wide">What should we <span>make?</span></span>
                <span className="gift-small">Choose a <span>gift</span></span>
              </>
            )}
          </h2>
          <button type="button" className="gift-picker-close" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden />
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
          </div>
        )}
      </div>
    </dialog>
  );
}
