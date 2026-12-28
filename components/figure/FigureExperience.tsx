import { LockKeyhole, RefreshCw } from "lucide-react";
import { useFormStatus } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { pageTitle } from "@/components/pageTitle";
import BoxNameEditor from "@/app/result/[id]/BoxNameEditor";
import { startCheckout } from "@/app/result/[id]/actions";
import ChoiceTabs, { Choice, type Part } from "@/components/ChoiceTabs";
import CountryButton from "@/components/CountryButton";
import GiftIcon from "@/components/portrait/GiftIcon";
import PreviewReveal from "@/components/PreviewReveal";
import PriceButton from "@/components/PriceButton";
import PurchaseInfo from "@/components/PurchaseInfo";
import QuantityControl from "@/components/QuantityControl";
import { buyBar } from "@/components/buyBar";
import { addToCart } from "@/lib/cart";
import { openCart } from "@/lib/cartWindow";
import { zoneOf } from "@/lib/countries";
import { currencyOf, formatPrice, priceFor, type Currency, type Product } from "@/lib/money";
import { useCountry } from "@/lib/useCountry";
import { figureName, type AccessoryPack } from "@/lib/presets";
import type { Subject } from "@/lib/subject";
import type { figureProducts } from "@/lib/pricing";
import { FIGURE_FORMATS, type FigureFormat } from "@/lib/shop";
import { loadingLines } from "./loadingLines";
import { boxes } from "./CollectorCard";
import "./FigureExperience.css";

export type FigureResult = {
  id: string;
  previewUrl: string;
  withdrawalNotice: boolean;
  /** Where the visitor seems to be, to suggest where to ship. */
  country?: string | null;
  name: string;
  age: string;
  editable?: boolean;
};

export type Phase = "checking" | "who" | "preparing" | "making" | "opening" | "ready";

const note = "text-[#54504a] md:max-w-[36ch] md:text-pretty";
/** The lower price for several, and once it applies, what it saves. */
function offer(product: Product, quantity: number, currency: Currency) {
  const { each, saved } = priceFor(product, quantity, currency);
  if (saved) return `${formatPrice(each, currency)} each: you save ${formatPrice(saved, currency)}`;
  return product.many && `${product.many.from} or more: ${formatPrice(priceFor(product, product.many.from, currency).each, currency)} each, mix any figures`;
}

function Wait({ packId, subject, phase }: {
  packId: string;
  subject?: Subject;
  phase: Exclude<Phase, "who" | "ready">;
}) {
  const [index, setIndex] = useState(0);
  const lines = loadingLines(packId, subject);
  useEffect(() => {
    if (phase !== "making" || index === lines.length - 1) return;
    const timer = window.setTimeout(() => setIndex(index + 1), 6000);
    return () => window.clearTimeout(timer);
  }, [phase, index, lines.length]);

  return (
    <>
      <p className={`text-[14px]/[1.55] font-normal text-balance md:text-base/[1.55] ${note}`} role="status">
        {phase === "opening" ? "Your figure is ready. Loading your preview." :
          "We’ve got your photo. Your figure will appear here as soon as it’s ready."}
      </p>
      <div className="figure-track" role="progressbar" aria-label="Creating figure" />
      <p className={`text-[13px]/[1.55] font-normal text-pretty ${note}`}>{lines[index]}</p>
    </>
  );
}

function BuyButton({ price, disabled }: { price: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return <PriceButton type="submit" price={price} disabled={pending || disabled}>{pending ? "Opening checkout…" : "Download"}</PriceButton>;
}

type Props = {
  photo?: string;
  subject?: Subject;
  pack: AccessoryPack;
  phase: Phase;
  products: typeof figureProducts;
  result: FigureResult | null;
  onReady?: () => void;
  onUpdate: (result: FigureResult) => void;
  /** The way back, above the title on the web. Phones have it in the top bar. */
  back: ReactNode;
  /** A button on the picture. */
  onPicture?: ReactNode;
  children?: ReactNode;
};

const ICONS = { Digital: "digital", Sticker: "sticker", Card: "card" } as const;

/** From the photo to the finished figure. The picture keeps its place and size all the way. */
export default function FigureExperience({ photo, subject, pack, phase, products, result, onReady, onUpdate, back, onPicture, children }: Props) {
  const [number, , , Badge] = boxes[pack.id];
  const [dirty, setDirty] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [format, setFormat] = useState<FigureFormat>(FIGURE_FORMATS[0]);
  const product = products[format];
  const digital = format === "Digital";
  const [quantity, setQuantity] = useState(1);
  const country = useCountry(result?.country);
  const currency = currencyOf(country);
  const order = priceFor(product, quantity, currency);
  const rate = country && product.shipping?.[zoneOf(country)];
  const step = (direction: number) => {
    const index = FIGURE_FORMATS.indexOf(format);
    setFormat(FIGURE_FORMATS[(index + direction + FIGURE_FORMATS.length) % FIGURE_FORMATS.length]);
  };
  const title = useRef<HTMLHeadingElement>(null);
  const [updating, setUpdating] = useState(false);
  const wait = dirty || updating;

  useEffect(() => {
    if (!photo) return;
    title.current?.focus({ preventScroll: true });
    window.scrollTo({ behavior: "instant", top: 0 });
  }, [photo]);

  const parts: Part[] = result ? [{
    id: "gift", title: "Gift", value: product.name, columns: "grid-cols-3",
    choices: FIGURE_FORMATS.map((option) => (
      <Choice key={option} chosen={option === format} onChoose={() => setFormat(option)} className="gap-1 text-[13.5px]/[1.2] md:h-[92px]">
        <GiftIcon gift={ICONS[option]} />
        {option}
        <span className="text-[12.5px]/[1.2] font-semibold text-ink/65">{formatPrice(products[option].price[currency], currency)}</span>
      </Choice>
    )),
  }] : [];
  if (result && result.editable !== false) parts.push({
    id: "name", title: "Name on the box", value: [result.name, result.age].filter(Boolean).join(", ") || "Optional", columns: "items-center",
    choices: (
      <BoxNameEditor
        bare
        id={result.id}
        name={result.name}
        age={result.age}
        onDirtyAction={setDirty}
        onSavedAction={(update) => {
          setUpdating(update.previewUrl !== result.previewUrl);
          onUpdate({ ...result, ...update });
        }}
      />
    ),
  });
  if (!digital) parts.push({
    id: "count", title: "How many", value: String(quantity), columns: "place-content-center", inline: true,
    choices: <QuantityControl label={product.name} value={quantity} onChange={setQuantity} className="h-12" />,
  });

  return (
    // Phones: everything on one screen, and the picture takes the height that is left.
    <section style={{ "--row": "clamp(38px, 5.6svh, 50px)" } as CSSProperties}
      className="figure-experience mx-auto flex max-w-6xl flex-col max-md:min-h-[calc(100svh-58px)] max-md:pb-[calc(136px+env(safe-area-inset-bottom))] md:grid md:grid-cols-[1.35fr_minmax(336px,1fr)] md:gap-7 md:px-6 md:pt-2 md:pb-10 lg:gap-13">
      <div className="relative min-h-[170px] flex-1 md:sticky md:top-[84px] md:h-[clamp(520px,100svh-124px,672px)] md:self-start">
        <PreviewReveal
          key={retry}
          kind="figure"
          pack={pack}
          format={format}
          onStep={step}
          photo={photo}
          previewUrl={result?.previewUrl}
          alt={`${result?.name || pack.label} action figure · ${product.name}`}
          onReady={() => {
            setUpdating(false);
            onReady?.();
          }}
          onError={() => setFailed(true)}
        />
        {onPicture}
      </div>
      <div className="flex min-w-0 flex-col max-md:min-h-[calc(var(--row)*2+171px)] md:min-h-[clamp(636px,100svh-124px,672px)]">
        <div className="max-md:hidden">{back}</div>
        <div className={phase === "ready" && !failed ? "max-md:sr-only" : "max-md:pt-5 max-md:text-center"}>
          <p className="mb-1.5 inline-flex items-center gap-[7px] text-[12px] font-extrabold tracking-[.07em] text-(--back) uppercase"><Badge size={17} aria-hidden /> {pack.label} &nbsp;/&nbsp; No. {String(number).padStart(2, "0")}</p>
          <h1 ref={title} tabIndex={-1} aria-live="polite" className={`outline-none ${pageTitle}`}>
            {failed ? "Preview unavailable" : phase === "who" ? "One quick question" : `${phase === "ready" ? "Meet" : "Making"} your mini.`}
          </h1>
        </div>
        {failed ? (
          <div className="max-md:px-4 max-md:text-center">
            <p role="alert" className={`mt-2 text-[14px]/[1.55] font-[550] text-balance md:text-base/[1.55] ${note}`}>Your figure is saved. Reload the preview without using another try.</p>
            <button type="button" className="photo-button mt-4 rounded-full" onClick={() => {
              setFailed(false);
              setUpdating(true);
              setRetry(retry + 1);
            }}><RefreshCw size={17} aria-hidden /> Reload preview</button>
          </div>
        ) : phase === "who" ? <div className="max-md:px-4 max-md:text-center">{children}</div> : phase !== "ready" ? (
          <div className="mt-2 max-md:px-4 max-md:text-center"><Wait phase={phase} packId={pack.id} subject={subject} /></div>
        ) : result && (
          <>
            <ChoiceTabs parts={parts} />
            <div className={`${buyBar} before:hidden md:mt-auto md:pt-7`}>
              {/* Two lines for every gift, so the button stays where it is. */}
              <div role="status" className="mb-2 text-center text-[13px]/[1.5] font-semibold text-ink/75 md:text-left">
                <p>{dirty ? "Update your box before checkout." : updating ? "Loading your updated preview…" : product.detail}</p>
                {digital ? (
                  <p className="flex min-h-7 items-center justify-center gap-1.5 whitespace-nowrap max-[350px]:text-[11.5px] md:justify-start"><LockKeyhole size={13} aria-hidden /> One-time payment · Secure checkout by Stripe</p>
                ) : (
                  <div className="flex min-h-7 flex-wrap items-center justify-center gap-x-1.5 md:justify-start">
                    Shipping to <CountryButton guess={result.country} /> {rate ? `from ${formatPrice(rate.first[currency], currency)}` : "added at checkout"}
                  </div>
                )}
              </div>
              {digital ? (
                <form action={startCheckout}>
                  <input type="hidden" name="id" value={result.id} />
                  <input type="hidden" name="country" value={country ?? ""} />
                  <BuyButton price={formatPrice(product.price[currency], currency)} disabled={wait} />
                </form>
              ) : (
                <PriceButton price={formatPrice(order.total, currency)} disabled={wait} onClick={() => {
                  addToCart({ id: result.id, format, quantity, name: figureName(result.name, pack.id), previewUrl: result.previewUrl });
                  setQuantity(1);
                  openCart();
                }}>Save to cart</PriceButton>
              )}
            </div>
            <div role="status" className="mt-2 grid min-h-[35px] items-center px-4 text-center text-balance md:px-0 md:text-left">
              {!digital ? <p className="text-[13px]/[1.35] font-bold text-[#1c7a3e]">{offer(product, quantity, currency)}</p> : result.withdrawalNotice && (
                <p className="text-[12px]/[1.45] font-medium text-ink/70">Delivered instantly: the 14-day cancellation period ends once your figure is unlocked.</p>
              )}
            </div>
            <PurchaseInfo quiet />
          </>
        )}
      </div>
    </section>
  );
}
