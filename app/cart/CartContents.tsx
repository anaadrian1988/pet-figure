"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Plus, ShoppingBag } from "lucide-react";
import type { FigureSummary } from "@/app/api/figures/route";
import CountryButton from "@/components/CountryButton";
import NewDesignPicker from "@/components/NewDesignPicker";
import { SavedProduct } from "@/components/portrait/ProductView";
import PurchaseInfo from "@/components/PurchaseInfo";
import QuantityControl from "@/components/QuantityControl";
import { countItems, refreshCart, setQuantity, useCart, type CartItem, type PrintFormat } from "@/lib/cart";
import { itemsFor } from "@/lib/catalogue";
import { zoneOf } from "@/lib/countries";
import { deliveryOf, portraitParcels, portraitProduct } from "@/lib/delivery";
import { openWindow } from "@/lib/giftWindow";
import { currencyOf, deliveryDates, formatPrice, parcelsFor, priceFor, type Product } from "@/lib/money";
import { countPortraits, editHref, setPortraitQuantity, usePortraits, type PortraitItem } from "@/lib/portraitCart";
import { figureName } from "@/lib/presets";
import { deliveryFee, giftPrice, giftPriceText, portraitPrice, untilFreeDelivery } from "@/lib/prices";
import type { FigureFormat } from "@/lib/shop";
import { useCountry } from "@/lib/useCountry";
import { startOrder } from "./actions";
import AddDesign from "./AddDesign";
import Parcels from "./Parcels";

export type Products = Record<FigureFormat, Product>;

/** What a figure is printed on, below the portraits. */
const PRINTS: { format: PrintFormat; one: string }[] = [
  { format: "Sticker", one: "sticker" },
  { format: "Card", one: "card" },
];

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

const underlined = "inline-flex min-h-11 items-center text-[14.5px] font-bold underline underline-offset-4";

function Gift({ picture, title, detail, price, quantity, onQuantity, edit }: {
  picture: ReactNode; title: string; detail: string; price: string; quantity: number; onQuantity: (quantity: number) => void; edit?: string;
}) {
  const label = `${title}, ${detail}`;
  return (
    <li className="flex gap-3.5 border-b border-ink/10 py-3.5">
      <div className="grid h-[92px] w-[76px] flex-none place-items-center overflow-hidden rounded-[14px]">{picture}</div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="flex items-baseline justify-between gap-3 text-base/[1.3] font-extrabold">{title} <span>{price}</span></p>
        <p className="mt-0.5 text-[13.5px]/[1.4] text-ink/70">{detail.replace(/ × | cm/g, (part) => part.replaceAll(" ", "\u00a0"))}</p>
        <div className="mt-auto -mb-2.5 flex items-center justify-between">
          <QuantityControl label={label} value={quantity} onChange={onQuantity} removable plain className="-ml-3 h-11" />
          {edit && <Link href={edit} aria-label={`Edit ${label}`} className={underlined}>Edit</Link>}
        </div>
      </div>
    </li>
  );
}

/**
 * What is in the cart, with the total and the checkout below it. The same in the window over the page and on /cart.
 * `guess` is where the visitor seems to be (`known` is false while that is being asked, so no price shows in the wrong currency), and `today` the server's date for the delivery dates, when a server sent the page.
 */
export default function CartContents({ products, guess, known = true, today }: { products: Products; guess: string | null; known?: boolean; today?: string }) {
  const items = useCart();
  const portraits = usePortraits() ?? [];
  const country = useCountry(guess);
  const currency = currencyOf(country);
  const priced = known || !!country;
  const show = (cents: number, short = false) => (priced ? formatPrice(cents, currency, short) : "\u00a0");
  const [now] = useState(() => today ?? new Date().toISOString());
  const [problem, checkout, opening] = useActionState(startOrder, null);
  const expired = useFreshDesigns(items);
  const picker = useRef<HTMLDialogElement>(null);
  const gifts = useRef<HTMLDialogElement>(null);
  const [adding, setAdding] = useState(PRINTS[0]);
  const [picking, setPicking] = useState(false);
  const add = (print: (typeof PRINTS)[number]) => {
    setAdding(print);
    setPicking(true);
    picker.current?.showModal();
    // Otherwise Safari puts a focus ring around the close button after a tap.
    picker.current?.querySelector("h2")?.focus();
  };

  const available = new Set(itemsFor("portrait", country).map((item) => item.id));
  const blocked = portraits.some((item) => item.gift ? !!country && !deliveryOf(item, zoneOf(country)) : !available.has(portraitProduct(item)));
  const count = countItems(items ?? []) + countPortraits(portraits);
  const figures = PRINTS.map(({ format }) => ({
    format,
    product: products[format],
    quantity: countItems((items ?? []).filter((item) => item.format === format)),
  }));
  // A portrait on a card costs the same as a figure on one, and counts for the same discount.
  const isCard = (item: PortraitItem) => !item.gift && portraitProduct(item) === "portrait-card";
  const portraitCards = countPortraits(portraits.filter(isCard));
  const lines = figures.map((line) => (line.format === "Card" ? { ...line, quantity: line.quantity + portraitCards } : line));
  const eachOf = (format: PrintFormat) => {
    const { product, quantity } = lines.find((line) => line.format === format)!;
    return priceFor(product, quantity, currency).each;
  };
  const portraitEach = (item: PortraitItem) => (item.gift ? giftPrice(item.gift, currency) : isCard(item) ? eachOf("Card") : portraitPrice(item.detail, currency, item.scenes.length));
  const subtotal = lines.reduce((sum, { product, quantity }) => sum + priceFor(product, quantity, currency).total, 0) +
    portraits.reduce((sum, item) => sum + (isCard(item) ? 0 : portraitEach(item) * item.quantity), 0);
  const zone = country && zoneOf(country);
  const parcels = zone ? [...portraitParcels(portraits, zone), ...parcelsFor(figures, zone)] : [];
  // Only downloads: nothing to send.
  const download = figures.every(({ quantity }) => !quantity) && portraits.every((item) => !item.gift && portraitProduct(item) === "portrait-digital");
  const delivery = download ? 0 : deliveryFee(subtotal, currency);

  return (
    <>
      <div data-scrolls className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 text-[15px]/[1.45] font-medium [scrollbar-width:thin] sm:pr-0 sm:pl-[30px]">
        {/* A fixed width beside the scrollbar, so the prices stay in line with the total below. */}
        <div className="flex min-h-full flex-col sm:w-[380px]">
          {expired > 0 && (
            <p role="status" className="mt-1 mb-3 rounded-[13px] bg-cream-deep px-4 py-2.5 text-[14px]">
              {expired === 1 ? "A design has expired and left your cart." : `${expired} designs have expired and left your cart.`} Make it again with the same photo to order it.
            </p>
          )}
          {count > 0 ? (
            <>
              <ul className="border-t border-ink/10">
                {portraits.map((item) => {
                  const [title, ...choices] = item.detail.split(", ");
                  return (
                    <Gift key={item.key} title={title} detail={[item.name, choices.join(", ")].filter(Boolean).join(" · ")}
                      price={item.gift && priced ? giftPriceText(giftPrice(item.gift, currency) * item.quantity, currency) : show(portraitEach(item) * item.quantity, true)} quantity={item.quantity} onQuantity={(quantity) => setPortraitQuantity(item.key, quantity)}
                      edit={item.preview && editHref(item)} picture={<SavedProduct item={item} />} />
                  );
                })}
                {PRINTS.map((print) => {
                  const product = products[print.format];
                  const rows = (items ?? []).filter((item) => item.format === print.format);
                  const all = lines.find((line) => line.format === print.format)!.quantity;
                  const { each, saved } = priceFor(product, all, currency);
                  return rows.length > 0 && [
                    ...rows.map((item) => (
                      <Gift key={item.id + print.format} title={product.name} detail={item.quantity > 1 ? `${item.name} · ${show(each)} each` : item.name}
                        price={show(each * item.quantity)} quantity={item.quantity} onQuantity={(quantity) => setQuantity(item, quantity)}
                        edit={`/result/${item.id}`}
                        picture={
                          <span className="grid size-full place-items-center bg-toy-sky">
                            {/* eslint-disable-next-line @next/next/no-img-element -- the same hosted preview file as on the results page */}
                            <img src={item.previewUrl} alt="" className="h-20 w-[62px] figure-corners object-cover" />
                          </span>
                        } />
                    )),
                    <li key={print.format} className="flex items-center justify-between gap-3 border-b border-ink/10 py-0.5 text-[13.5px]">
                      {product.many && (saved
                        ? <span className="font-bold text-[#1c7a3e]">You save {show(saved)}</span>
                        : <span className="text-ink/70">Add {product.many.from - all} more: {show(product.many.off[currency], true)} off each</span>)}
                      <button type="button" aria-haspopup="dialog" onClick={() => add(print)} className={`ml-auto ${underlined}`}>Add a {print.one}</button>
                    </li>,
                  ];
                })}
              </ul>
              <button type="button" aria-haspopup="dialog" onClick={() => openWindow(gifts.current)} className="flex min-h-[58px] w-full items-center gap-2.5 text-left text-[15px] font-bold">
                <Plus size={19} aria-hidden /> Add another gift
              </button>
              <dl className="grid gap-1.5 border-t border-ink/10 pt-3 text-[14px] text-ink/70 [&>div]:flex [&>div]:justify-between [&>div]:gap-3">
                <div><dt>{count} {count === 1 ? "gift" : "gifts"}</dt><dd>{show(subtotal)}</dd></div>
                {!download && <div><dt>Delivery</dt><dd>{priced && !delivery ? "Free" : show(delivery)}</dd></div>}
              </dl>
              {/* Keeps its height when delivery becomes free, so nothing moves. */}
              {!download && <p className="mt-1.5 min-h-[19px] text-[13px] text-ink/70">{priced && delivery > 0 && `Add ${show(untilFreeDelivery(subtotal, currency), true)} more for free delivery`}</p>}
              {parcels.length > 1 && (
                <div className="mt-3"><Parcels parcels={parcels.map(({ names, days }) => ({ names, dates: deliveryDates(now, days, true) }))} /></div>
              )}
              <p className="mt-3 text-center text-[13px]/[1.6] text-ink/70">Secure checkout by Stripe<br />Free digital downloads included</p>
              <div className="pb-5"><PurchaseInfo /></div>
            </>
          ) : items && (
            <section aria-label="Empty cart" className="grid flex-1 content-center justify-items-center py-8 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-cream-deep"><ShoppingBag size={24} aria-hidden /></span>
              <p className="mt-3 mb-5 text-[17px] font-extrabold">Your cart is empty</p>
              <button type="button" aria-haspopup="dialog" onClick={() => openWindow(gifts.current)}
                className="btn-tint h-[58px] w-full max-w-[340px] rounded-full bg-toy-red font-display text-base text-white">Create a gift</button>
            </section>
          )}
        </div>
      </div>
      {count > 0 && (
        <div className="sticky bottom-0 flex-none bg-cream px-5 pt-1 pb-[max(18px,env(safe-area-inset-bottom))] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-5 before:bg-linear-to-t before:from-cream before:to-transparent sm:px-[30px] sm:pb-[30px]">
          {blocked && <p role="status" className="mb-2 text-[14px] font-bold">Some gifts can’t be shipped here. Choose a framed print or another country.</p>}
          <p className="flex justify-between gap-3 text-lg/[1.3] font-extrabold">Total <span>{show(subtotal + delivery)}</span></p>
          <div className="mt-1 mb-3.5 flex flex-wrap items-center gap-x-1.5 text-[14px]/[1.5] font-medium text-ink/70">
            {download ? "Digital download" : (
              <>
                With delivery to <CountryButton guess={guess} />
                {parcels.length > 0 && (
                  <span className="whitespace-nowrap">
                    {deliveryDates(now, [Math.min(...parcels.map(({ days }) => days[0])), Math.max(...parcels.map(({ days }) => days[1]))], true)}
                  </span>
                )}
              </>
            )}
          </div>
          <form action={checkout}>
            <input type="hidden" name="items" value={JSON.stringify((items ?? []).map(({ id, format, quantity }) => ({ id, format, quantity })))} />
            <input type="hidden" name="portraits" value={countPortraits(portraits)} />
            <input type="hidden" name="country" value={country ?? ""} />
            {problem && <p role="alert" className="mb-2 text-center text-[14px] font-bold text-[#bb1821]">{problem}</p>}
            <button type="submit" disabled={opening} className="btn-tint h-[58px] w-full rounded-full bg-toy-red font-display text-base text-white disabled:opacity-60">
              {opening ? "Opening checkout…" : "Checkout"}
            </button>
          </form>
        </div>
      )}
      <NewDesignPicker dialog={gifts} />
      <AddDesign dialog={picker} open={picking} onClose={() => setPicking(false)} format={adding.format} one={adding.one} />
    </>
  );
}
