import { LockKeyhole, RefreshCw } from "lucide-react";
import { useFormStatus } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import BoxNameEditor from "@/app/result/[id]/BoxNameEditor";
import { startCheckout } from "@/app/result/[id]/actions";
import CountryButton from "@/components/CountryButton";
import PreviewReveal from "@/components/PreviewReveal";
import PurchaseInfo from "@/components/PurchaseInfo";
import type { AccessoryPack } from "@/lib/presets";
import type { Subject } from "@/lib/subject";
import type { figureProducts } from "@/lib/pricing";
import { FIGURE_FORMATS, type FigureFormat } from "@/lib/shop";
import ProductPicker from "./ProductPicker";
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
/* Phones: held at the bottom of the screen, and out of sight while a name is typed (buy-bar in PackPage.css). */
const buyBar =
  "buy-bar mt-3 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:bg-cream max-md:px-4 max-md:pt-2 max-md:pb-[max(12px,env(safe-area-inset-bottom))] " +
  "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-5 before:bg-linear-to-t before:from-cream before:to-transparent md:before:hidden";
const smallPrint = "mt-1 md:mt-2.5 text-[12px]/[1.55] font-medium text-balance text-[#54504a]";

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
  return (
    <button className="photo-button text-[clamp(14px,3.9vw,17px)] disabled:opacity-60" type="submit" disabled={pending || disabled}>
      {pending ? "Opening checkout…" : `Download · ${price}`}
    </button>
  );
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
  /** On web, show the title above the picture, like the My designs page. */
  titleAbove?: boolean;
  children?: ReactNode;
};

export default function FigureExperience({ photo, subject, pack, phase, products, result, onReady, onUpdate, titleAbove, children }: Props) {
  const [number, , , Badge] = boxes[pack.id];
  const [dirty, setDirty] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [picked, setPicked] = useState<FigureFormat>();
  const format = picked ?? FIGURE_FORMATS[0];
  const product = products[format];
  const step = (direction: number) => {
    const index = FIGURE_FORMATS.indexOf(format);
    setPicked(FIGURE_FORMATS[(index + direction + FIGURE_FORMATS.length) % FIGURE_FORMATS.length]);
  };
  const title = useRef<HTMLHeadingElement>(null);
  const ready = phase === "ready";
  const complete = ready && !failed;
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!photo) return;
    title.current?.focus({ preventScroll: true });
    title.current?.closest(".figure-page")?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [photo]);

  return (
    <section className={`figure-experience mx-auto w-full md:mt-2 ${complete ? "max-md:mb-[78px]" : ""}`}>
      <div className={`grid items-center gap-1 text-center md:gap-3 md:grid-cols-[var(--picture,49%)_minmax(0,1fr)] md:gap-x-[var(--gap,6%)] md:text-left ${titleAbove ? "md:gap-y-[30px]" : "md:gap-y-[18px]"} ${complete ? "max-md:rounded-3xl max-md:bg-white max-md:shadow-[0_2px_8px_#1414140d] md:items-start" : ""}`}>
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
        <div className={`min-w-0 ${titleAbove ? "md:contents" : ""} ${complete ? "max-md:px-3.5" : ""}`}>
          <div className={titleAbove ? "contents md:order-first md:col-span-full md:flex md:flex-col-reverse md:items-start md:gap-[9px]" : "contents"}>
          <div className={`inline-flex items-center gap-[7px] self-center text-[12px] font-extrabold tracking-[.07em] text-(--back) uppercase ${titleAbove ? "md:h-[21px] md:self-start" : ""}`}><Badge size={17} aria-hidden /> {pack.label} &nbsp;/&nbsp; No. {String(number).padStart(2, "0")}</div>
          <h1 ref={title} tabIndex={-1} aria-live="polite"
            className={`mt-1 mb-[5px] font-display text-[clamp(18px,5.4vw,24px)]/[1.2] tracking-[-.02em] outline-none ${titleAbove
              ? "md:my-0 md:text-[42px]/[1.14] md:tracking-[-.035em]" : complete
              ? "md:my-2.5 md:text-[clamp(28px,3.6vw,38px)]/[1.1]" : "md:mt-[18px] md:mb-3.5 md:text-[clamp(36px,4vw,50px)]/[1.1]"}`}>
            {failed ? "Preview unavailable" : phase === "who" ? "One quick question" : (
              <>{ready ? "Meet" : "Making"} your <span className="text-toy-red">mini.</span></>
            )}
          </h1>
          </div>
          <div className={titleAbove ? "contents md:block md:min-w-0" : "contents"}>
          {failed ? (
            <>
              <p role="alert" className={`text-[14px]/[1.55] font-[550] text-balance md:text-base/[1.55] ${note}`}>Your figure is saved. Reload the preview without using another try.</p>
              <button type="button" className="photo-button mt-4" onClick={() => {
                setFailed(false);
                setUpdating(true);
                setRetry(retry + 1);
              }}><RefreshCw size={17} aria-hidden /> Reload preview</button>
            </>
          ) : phase === "who" ? children : phase !== "ready" ? (
            <Wait phase={phase} packId={pack.id} subject={subject} />
          ) : result && (
            <>
              <ProductPicker
                products={products}
                selected={format}
                onChoose={setPicked}
              />
              {result.editable !== false && (
                <BoxNameEditor
                  id={result.id}
                  name={result.name}
                  age={result.age}
                  onDirtyAction={setDirty}
                  onSavedAction={(update) => {
                    setUpdating(update.previewUrl !== result.previewUrl);
                    onUpdate({ ...result, ...update });
                  }}
                />
              )}
              {/* Every product says the same three things in the same order: what you get, payment, delivery.
                  On phones they also get the same height here, so nothing moves when another one is chosen. */}
              <div className="max-md:min-h-[84px] max-[22.4rem]:min-h-[103px]">
                <p className="mt-3 text-[13px] font-medium text-[#54504a] md:mt-[18px] md:border-t md:border-[#14141424] md:pt-4" aria-live="polite" aria-atomic="true">
                  <strong className="text-ink">{product.name} · </strong>
                  {product.detail}
                </p>
                {format === "Digital" ? (
                  <form action={startCheckout} className={buyBar}>
                    <input type="hidden" name="id" value={result.id} />
                    <BuyButton price={product.price} disabled={dirty || updating} />
                  </form>
                ) : (
                  /* Design only until the cart can handle shipping and the included PNG. */
                  <div className={buyBar}>
                    <button className="photo-button text-[clamp(14px,3.9vw,17px)]" type="button" disabled>
                      Add to cart · {product.price}
                    </button>
                  </div>
                )}
                <p role="status" className={`flex items-center justify-center gap-1.5 md:justify-start ${smallPrint}`}><LockKeyhole size={13} aria-hidden />
                  {dirty ? "Update your box before checkout." : updating ? "Loading your updated preview…" : "One-time payment · Secure checkout by Stripe"}
                </p>
                {format !== "Digital" ? (
                  <div className={`flex flex-wrap items-center justify-center gap-x-1.5 md:justify-start ${smallPrint}`}>
                    Shipping to <CountryButton guess={result.country} /> added at checkout
                  </div>
                ) : result.withdrawalNotice && (
                  <p className={`mx-auto max-w-[50ch] md:mx-0 md:max-w-none md:text-pretty ${smallPrint}`}>Delivered instantly: the 14-day cancellation period ends once your figure is unlocked.</p>
                )}
              </div>
              <PurchaseInfo quiet />
            </>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
