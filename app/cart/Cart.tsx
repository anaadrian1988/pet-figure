"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { LockKeyhole, Plus, ShoppingBag } from "lucide-react";
import type { FigureSummary } from "@/app/api/figures/route";
import CountryButton from "@/components/CountryButton";
import NewDesignPicker from "@/components/NewDesignPicker";
import PurchaseInfo from "@/components/PurchaseInfo";
import QuantityControl from "@/components/QuantityControl";
import { SiteLink } from "@/components/SiteHeader";
import { buyBar } from "@/components/buyBar";
import { countItems, refreshCart, setQuantity, useCart, type CartItem, type PrintFormat } from "@/lib/cart";
import { itemsFor } from "@/lib/catalogue";
import { zoneOf } from "@/lib/countries";
import { deliveryDates, formatPrice, priceFor, shippingFor, type Product } from "@/lib/money";
import { figureName } from "@/lib/presets";
import { productHref, SHOP_PRODUCTS, type FigureFormat, type ShopProduct } from "@/lib/shop";
import { countPortraits, usePortraits } from "@/lib/portraitCart";
import { useCountry } from "@/lib/useCountry";
import { startOrder } from "./actions";
import AddDesign from "./AddDesign";
import Parcels from "./Parcels";
import PortraitRows from "./PortraitRows";
import "@/components/figure/PackPage.css";

type Products = Record<FigureFormat, Product>;

/**
 * Every section is always shown, in the site's order: portraits, storybooks, then what a figure is printed on.
 * Each one with something in it is its own card, and `header` is its colour.
 */
const SECTIONS: { title: string; one: string; product: ShopProduct["id"]; format?: PrintFormat; header?: string }[] = [
  { title: "Portraits", one: "portrait", product: "portrait" },
  { title: "Storybooks", one: "storybook", product: "storybook" },
  { title: "Stickers", one: "sticker", product: "action-figure", format: "Sticker", header: "bg-[#e0f1ff]" },
  { title: "Greeting cards", one: "card", product: "action-figure", format: "Card", header: "bg-[#fff0c4]" },
];

const outlined = "flex items-center justify-center gap-1.5 rounded-[13px] bg-white font-bold shadow-[inset_0_0_0_1.5px_#14141426] hover:bg-[#fff5dc]";
const small = "text-[13px] text-[#54504a]";
const card = "overflow-hidden rounded-[20px] bg-white px-3.5 pb-3 shadow-[0_2px_10px_#14141412] md:px-5 md:pb-4";
const cardHeader = "flex items-center justify-between gap-2.5 whitespace-nowrap -mx-3.5 px-3.5 py-[9px] md:-mx-5 md:px-5";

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
    <li className="flex items-center gap-3 border-[#14141414] py-2.5 not-first:border-t">
      {/* eslint-disable-next-line @next/next/no-img-element -- the same hosted preview file as on the results page */}
      <img src={item.previewUrl} alt="" className="h-20 w-[62px] flex-none figure-corners bg-cream object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-extrabold">{item.name}</p>
        <p className={small}>{formatPrice(each)} each</p>
      </div>
      <div className="grid justify-items-end gap-1.5">
        <p className="text-base/[1.3] font-extrabold">{formatPrice(each * item.quantity)}</p>
        <QuantityControl label={`${item.name}, ${product.name}`} value={item.quantity} removable className="h-[42px]"
          onChange={(quantity) => setQuantity(item, quantity)} />
      </div>
    </li>
  );
}

/**
 * `country` is where the visitor seems to be, and `today` the server's date, for the delivery dates.
 */
export default function Cart({ products, country: guess, today }: { products: Products; country: string | null; today: string }) {
  const items = useCart();
  const portraits = usePortraits() ?? [];
  const country = useCountry(guess);
  const [problem, checkout, opening] = useActionState(startOrder, null);
  const expired = useFreshDesigns(items);
  const picker = useRef<HTMLDialogElement>(null);
  const gifts = useRef<HTMLDialogElement>(null);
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
  const available = new Set(itemsFor("portrait", country).map((item) => item.id));
  const blockedPreview = portraits.some((item) => item.scenes.length ? !available.has("portrait-tile")
    : item.detail === "Pillow" && !available.has("portrait-pillow"));
  const count = countItems(items ?? []) + countPortraits(portraits);
  const lines = SECTIONS.flatMap(({ format }) => (format ? [{ product: products[format], quantity: countItems(inSection(format)) }] : []));
  const subtotal = lines.reduce((sum, { product, quantity }) => sum + priceFor(product, quantity).total, 0);
  const shipping = country && shippingFor(lines, zoneOf(country));
  const total = subtotal + (shipping ? shipping.cents : 0);

  return (
    <div className={`mx-auto w-full max-w-[1032px] px-4 pt-1 text-[15px]/[1.45] font-medium ${count ? "pb-[96px] md:pb-10" : "pb-10"} md:w-[calc(100%-48px)] md:px-0 md:pt-[30px]`}>
      {/* Never bigger than the logo above it, and in one colour, so it doesn't read as a second logo. */}
      <h1 className="flex items-baseline gap-2 font-display text-[17px]/[1.2] tracking-[-.01em] max-md:mx-1 max-md:mt-1 md:text-[22px]/[1.2]">
        Your cart {count > 0 && <span className="font-sans text-[13px] font-semibold tracking-normal text-[#54504a] md:text-[15px]">{count} {count === 1 ? "item" : "items"}</span>}
      </h1>
      {expired > 0 && (
        <p role="status" className="mt-3 rounded-[13px] bg-cream-deep px-4 py-2.5 text-[14px]">
          {expired === 1 ? "A design has expired and left your cart." : `${expired} designs have expired and left your cart.`} Make it again with the same photo to order it.
        </p>
      )}
      <div className="mt-2.5 grid items-start gap-3 md:mt-5 md:grid-cols-[minmax(0,1fr)_340px] md:gap-6 lg:gap-10">
        <div className="grid gap-2 md:gap-3">
          {SECTIONS.map(({ title, one, product, format, header }) => {
            const rows = inSection(format);
            const quantity = countItems(rows);
            const shop = SHOP_PRODUCTS.find((p) => p.id === product)!;
            const addLabel = <><Plus size={16} strokeWidth={2.6} aria-hidden /> Add<span className="sr-only"> a {one}</span></>;
            if (product === "portrait" && portraits.length) return (
              <section key={title} aria-label={title} className={card}>
                <div className={`${cardHeader} bg-[#ebe3fb]`}><h2 className="text-[17px] font-extrabold">{title}</h2></div>
                <PortraitRows items={portraits} />
                <SiteLink href="/portrait" className={`mt-1 h-11 w-full text-[14px] ${outlined}`}>
                  <Plus size={16} strokeWidth={2.6} aria-hidden /> Add another {one}
                </SiteLink>
              </section>
            );
            if (!format || !quantity) return (
              <section key={title} aria-label={title} className="flex items-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-[#1414142b] py-[5px] pr-2 pl-3 md:py-2 md:pr-3 md:pl-5">
                <Image src={`/home/product-${product}.webp`} alt="" width={88} height={88} className={`size-9 rounded-[10px] object-cover ${shop.tint}`} />
                <h2 className="mr-auto font-bold">{title}</h2>
                {format
                  ? <button type="button" aria-haspopup="dialog" onClick={() => add(format)} className={`h-10 px-4 text-[13px] ${outlined}`}>{addLabel}</button>
                  : <SiteLink href={productHref(shop)} className={`h-10 px-4 text-[13px] ${outlined}`}>{product === "storybook" ? "Preview" : addLabel}</SiteLink>}
              </section>
            );
            const { each, saved } = priceFor(products[format], quantity);
            const { many } = products[format];
            return (
              <section key={title} aria-label={title} className={card}>
                <div className={`${cardHeader} ${header}`}>
                  <h2 className="text-[17px] font-extrabold">{title}</h2>
                  {many && (saved
                    ? <p className="text-[13px] font-bold text-[#1c7a3e]">You save {formatPrice(saved)}</p>
                    : <p className={small}><span className="max-[359px]:hidden">Add </span>{many.from - quantity} more: {formatPrice(many.off, true)} off each</p>)}
                </div>
                <ul>{rows.map((item) => <Row key={item.id} item={item} product={products[format]} each={each} />)}</ul>
                <button type="button" aria-haspopup="dialog" onClick={() => add(format)} className={`mt-1 h-11 w-full text-[14px] ${outlined}`}>
                  <Plus size={16} strokeWidth={2.6} aria-hidden /> Add another {one}
                </button>
              </section>
            );
          })}
        </div>
        {/* Takes the place of the order summary. Before the cart is read (null) it only holds the space. */}
        {!count && (
          <section aria-label="Empty cart" className={`grid justify-items-center rounded-3xl bg-white p-6 text-center shadow-[0_2px_8px_#1414140d] ${items ? "" : "invisible"}`}>
            <span className="grid size-14 place-items-center rounded-full bg-cream-deep"><ShoppingBag size={24} aria-hidden /></span>
            <h2 className="mt-3 mb-4 text-[17px] font-extrabold">Your cart is empty</h2>
            <button type="button" aria-haspopup="dialog" className="photo-button" onClick={() => gifts.current?.showModal()}>Create a gift</button>
          </section>
        )}
        {count > 0 && <hr className="mx-1 my-1.5 border-[#14141426] md:hidden" />}
        {portraits.length > 0 ? (
          <section aria-label="Saved previews" className="grid gap-3 rounded-3xl bg-white p-5 shadow-sm md:sticky md:top-[92px]">
            <h2 className="text-[17px] font-extrabold">Saved in this browser</h2>
            <p>Portraits are previews only. Prices and delivery dates aren’t available yet.</p>
            <div className="flex flex-wrap items-center gap-2 text-sm">Shipping to <CountryButton guess={guess} /></div>
            {blockedPreview && <p role="status" className="font-bold">Some saved gifts can’t be shipped here. Choose a framed print or another country.</p>}
            {items?.length ? <p>Remove the previews from your cart to check out your other gifts.</p> : null}
            <SiteLink href="/#products" className={`${outlined} min-h-11`}>Explore more gifts</SiteLink>
          </section>
        ) : count > 0 && (
          <section aria-label="Order summary" className="rounded-3xl bg-white px-4 py-4 shadow-[0_2px_8px_#1414140d] md:sticky md:top-[92px] md:p-6">
            <h2 className="mb-2.5 text-[17px] font-extrabold">Order summary</h2>
            <dl className="grid gap-2.5 [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-3">
              <div><dt>{count} {count === 1 ? "item" : "items"}</dt><dd>{formatPrice(subtotal)}</dd></div>
              <div>
                <dt className="flex flex-wrap items-center gap-x-1.5">Shipping to <CountryButton guess={guess} /></dt>
                <dd>{shipping ? formatPrice(shipping.cents) : "–"}</dd>
              </div>
              {shipping && shipping.parcels.length > 0 && (
                <div className="*:w-full"><dd><Parcels parcels={shipping.parcels.map(({ names, days }) => ({ names, dates: deliveryDates(today, days) }))} /></dd></div>
              )}
              <div className="border-t border-[#1414141f] pt-3 text-[17px] font-extrabold"><dt>{shipping ? "Total" : "Total before shipping"}</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            <form action={checkout} className={buyBar}>
              <input type="hidden" name="items" value={JSON.stringify((items ?? []).map(({ id, format, quantity }) => ({ id, format, quantity })))} />
              <input type="hidden" name="portraits" value={countPortraits(portraits)} />
              <input type="hidden" name="country" value={country ?? ""} />
              {problem && <p role="alert" className="mb-2 text-center text-[14px] font-bold text-[#bb1821]">{problem}</p>}
              <button type="submit" disabled={opening} className="photo-button disabled:opacity-60">
                {opening ? "Opening checkout…" : `Checkout · ${formatPrice(total)}`}
              </button>
            </form>
            <p className={`mt-3 flex items-center justify-center gap-1.5 text-center ${small}`}><LockKeyhole size={13} aria-hidden /> Secure checkout by Stripe</p>
            <p className={`text-center ${small}`}>Free digital downloads included</p>
            <PurchaseInfo quiet />
          </section>
        )}
      </div>
      <NewDesignPicker dialog={gifts} />
      <AddDesign dialog={picker} open={picking} onClose={() => setPicking(false)} format={adding} one={SECTIONS.find((s) => s.format === adding)!.one} />
    </div>
  );
}
