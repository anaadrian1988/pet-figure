"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { LockKeyhole, Plus } from "lucide-react";
import type { FigureSummary } from "@/app/api/figures/route";
import CountryButton from "@/components/CountryButton";
import PurchaseInfo from "@/components/PurchaseInfo";
import QuantityControl from "@/components/QuantityControl";
import { SiteLink } from "@/components/SiteHeader";
import { buyBar } from "@/components/buyBar";
import { countItems, refreshCart, setQuantity, useCart, type CartItem, type PrintFormat } from "@/lib/cart";
import { formatPrice, priceFor, type Product } from "@/lib/money";
import { figureName } from "@/lib/presets";
import { productHref, SHOP_PRODUCTS, type FigureFormat, type ShopProduct } from "@/lib/shop";
import AddDesign from "./AddDesign";
import "@/components/figure/PackPage.css";

type Products = Record<FigureFormat, Product>;

/** Every section is always shown, in the site's order: portraits, storybooks, then what a figure is printed on. */
const SECTIONS: { title: string; one: string; product: ShopProduct["id"]; format?: PrintFormat }[] = [
  { title: "Portraits", one: "portrait", product: "portrait" },
  { title: "Storybooks", one: "storybook", product: "storybook" },
  { title: "Stickers", one: "sticker", product: "action-figure", format: "Sticker" },
  { title: "Greeting cards", one: "card", product: "action-figure", format: "Card" },
];

const outlined = "flex items-center justify-center gap-1.5 rounded-[13px] bg-white font-bold shadow-[inset_0_0_0_1.5px_#14141426] hover:bg-[#fff5dc]";
const small = "text-[13px] text-[#54504a]";

/** Look the designs up again when the cart opens: a name may have changed, and unpaid designs expire. */
function useFreshDesigns(items: CartItem[] | null) {
  const [expired, setExpired] = useState(0);
  const ids = items && [...new Set(items.map((item) => item.id))].join(",");
  useEffect(() => {
    if (!ids) return;
    const controller = new AbortController();
    fetch(`/api/figures?ids=${ids}`, { signal: controller.signal, cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then(({ figures }: { figures: FigureSummary[] }) => {
        const designs = new Map(figures.map((f) => [f.id, { name: figureName(f.petName, f.preset), previewUrl: f.previewUrl }]));
        // The lookup answers for at most 30 designs.
        const dropped = refreshCart(ids.split(",").slice(0, 30), designs);
        if (dropped) setExpired((count) => count + dropped);
      })
      .catch(() => {}); // Offline: keep showing the saved copy.
    return () => controller.abort();
  }, [ids]);
  return expired;
}

function Row({ item, product, each }: { item: CartItem; product: Product; each: number }) {
  return (
    <li className="flex items-center gap-3 border-t border-[#14141414] py-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element -- the same hosted preview file as on the results page */}
      <img src={item.previewUrl} alt="" className="h-[67px] w-[52px] flex-none rounded-lg bg-cream object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{item.name}</p>
        <p className={small}><span className="max-[359px]:hidden">{product.name} · </span>{formatPrice(each)}</p>
      </div>
      <QuantityControl label={`${item.name}, ${product.name}`} value={item.quantity} removable className="h-[42px]"
        onChange={(quantity) => setQuantity(item, quantity)} />
    </li>
  );
}

export default function Cart({ products, country }: { products: Products; country: string | null }) {
  const items = useCart();
  const expired = useFreshDesigns(items);
  const picker = useRef<HTMLDialogElement>(null);
  const [adding, setAdding] = useState<PrintFormat>("Sticker");
  const [picking, setPicking] = useState(false);
  const add = (format: PrintFormat) => {
    setAdding(format);
    setPicking(true);
    picker.current?.showModal();
    // Otherwise Safari puts a focus ring around the close button after a tap.
    picker.current?.querySelector("h2")?.focus();
  };

  const inSection = (format?: PrintFormat) => (items ?? []).filter((item) => item.format === format);
  const count = countItems(items ?? []);
  const total = SECTIONS.reduce((sum, { format }) => sum + (format ? priceFor(products[format], countItems(inSection(format))).total : 0), 0);

  return (
    <div className={`mx-auto w-full max-w-[1032px] px-4 pt-1 text-[15px]/[1.45] font-medium ${count ? "pb-[96px] md:pb-10" : "pb-10"} md:w-[calc(100%-48px)] md:px-0 md:pt-[30px]`}>
      <h1 className="font-display text-[clamp(21px,6.2vw,24px)]/[1.2] tracking-[-.02em] max-md:mx-1 md:text-[42px]/[1.14] md:tracking-[-.035em]">
        Your <span className="text-toy-red">cart</span>
      </h1>
      {expired > 0 && (
        <p role="status" className="mt-3 rounded-[13px] bg-cream-deep px-4 py-2.5 text-[14px]">
          {expired === 1 ? "A design has expired and left your cart." : `${expired} designs have expired and left your cart.`} Make it again with the same photo to order it.
        </p>
      )}
      <div className={`mt-3 grid items-start gap-3 md:mt-[30px] md:gap-6 lg:gap-10 ${count ? "md:grid-cols-[minmax(0,1fr)_340px]" : "md:max-w-[640px]"}`}>
        <div className="rounded-3xl bg-white px-4 shadow-[0_2px_8px_#1414140d] md:px-6">
          {SECTIONS.map(({ title, one, product, format }) => {
            const rows = inSection(format);
            const quantity = countItems(rows);
            const shop = SHOP_PRODUCTS.find((p) => p.id === product)!;
            const addLabel = <><Plus size={16} strokeWidth={2.6} aria-hidden /> Add<span className="sr-only"> a {one}</span></>;
            if (!format || !quantity) return (
              <section key={title} aria-label={title} className="flex items-center gap-3 border-[#14141414] py-2.5 not-first:border-t">
                <Image src={`/home/product-${product}.webp`} alt="" width={88} height={88} className={`size-11 rounded-[10px] object-cover ${shop.tint}`} />
                <h2 className="mr-auto font-bold">{title}</h2>
                {format
                  ? <button type="button" aria-haspopup="dialog" onClick={() => add(format)} className={`h-10 px-4 text-[13px] ${outlined}`}>{addLabel}</button>
                  : <SiteLink href={productHref(shop)} className={`h-10 px-4 text-[13px] ${outlined}`}>{addLabel}</SiteLink>}
              </section>
            );
            const { each, saved } = priceFor(products[format], quantity);
            const { many } = products[format];
            return (
              <section key={title} aria-label={title} className="border-[#14141414] pb-3.5 not-first:border-t">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <h2 className="font-bold">{title}</h2>
                  {many && (saved
                    ? <p className="text-[13px] font-bold text-[#1c7a3e]">You save {formatPrice(saved)}</p>
                    : <p className={small}>Add {many.from - quantity} more: {formatPrice(many.off, true)} off each</p>)}
                </div>
                <ul>{rows.map((item) => <Row key={item.id} item={item} product={products[format]} each={each} />)}</ul>
                <button type="button" aria-haspopup="dialog" onClick={() => add(format)} className={`mt-1 h-11 w-full text-[14px] ${outlined}`}>
                  <Plus size={16} strokeWidth={2.6} aria-hidden /> Add another {one}
                </button>
              </section>
            );
          })}
        </div>
        {count > 0 && (
          <section aria-label="Order summary" className="rounded-3xl bg-white px-4 py-4 shadow-[0_2px_8px_#1414140d] md:sticky md:top-[92px] md:p-6">
            <dl className="grid gap-2.5 [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-3">
              <div><dt>{count} {count === 1 ? "item" : "items"}</dt><dd>{formatPrice(total)}</dd></div>
              <div>
                <dt className="flex flex-wrap items-center gap-x-1.5">Shipping to <CountryButton guess={country} /></dt>
                <dd className={`${small} text-right`}>Added at checkout</dd>
              </div>
              <div className="border-t border-[#1414141f] pt-3 text-[17px] font-extrabold"><dt>Total before shipping</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            {/* Orders open once the print companies' accounts give real shipping prices (docs/unboxd-plan.md). */}
            <div className={buyBar}><button type="button" disabled className="photo-button">Checkout · {formatPrice(total)}</button></div>
            <p className={`mt-3 flex items-center justify-center gap-1.5 text-center ${small}`}><LockKeyhole size={13} aria-hidden /> Secure checkout by Stripe</p>
            <p className={`text-center ${small}`}>Free digital downloads included</p>
            <PurchaseInfo quiet />
          </section>
        )}
      </div>
      <AddDesign dialog={picker} open={picking} onClose={() => setPicking(false)} format={adding} one={SECTIONS.find((s) => s.format === adding)!.one} />
    </div>
  );
}
