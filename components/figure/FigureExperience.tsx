import { LockKeyhole, RefreshCw } from "lucide-react";
import { useFormStatus } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import BoxNameEditor from "@/app/result/[id]/BoxNameEditor";
import { startCheckout } from "@/app/result/[id]/actions";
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
  name: string;
  age: string;
  editable?: boolean;
};

export type Phase = "checking" | "who" | "preparing" | "making" | "opening" | "ready";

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
      <p className="loading-line" role="status">
        {phase === "opening" ? "Your figure is ready. Loading your preview." :
          "We’ve got your photo. Your figure will appear here as soon as it’s ready."}
      </p>
      <div className="figure-track" role="progressbar" aria-label="Creating figure" />
      <p className="wait-note">{lines[index]}</p>
    </>
  );
}

function BuyButton({ price, disabled }: { price: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="photo-button" type="submit" disabled={pending || disabled}>
      {pending ? "Opening checkout…" : `Download · ${price}`}
    </button>
  );
}

type Props = {
  photo?: string;
  subject?: Subject;
  pack: AccessoryPack;
  phase: Phase;
  initialFormat?: FigureFormat;
  products: typeof figureProducts;
  result: FigureResult | null;
  onReady?: () => void;
  onUpdate: (result: FigureResult) => void;
  children?: ReactNode;
};

export default function FigureExperience({ photo, subject, pack, phase, products, initialFormat, result, onReady, onUpdate, children }: Props) {
  const [number, , , Badge] = boxes[pack.id];
  const [dirty, setDirty] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [picked, setPicked] = useState<FigureFormat>();
  const format = picked ?? initialFormat ?? FIGURE_FORMATS[0];
  const product = products[format];
  const step = (direction: number) => {
    const index = FIGURE_FORMATS.indexOf(format);
    setPicked(FIGURE_FORMATS[(index + direction + FIGURE_FORMATS.length) % FIGURE_FORMATS.length]);
  };
  const title = useRef<HTMLHeadingElement>(null);
  const ready = phase === "ready";
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!photo) return;
    title.current?.focus({ preventScroll: true });
    title.current?.closest(".figure-page")?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [photo]);

  return (
    <section className="figure-experience" data-complete={ready && !failed}>
      <div className="experience-row">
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
        <div className="experience-info">
          <div className="experience-label"><Badge size={17} aria-hidden /> {pack.label} &nbsp;/&nbsp; No. {String(number).padStart(2, "0")}</div>
          <h1 ref={title} tabIndex={-1} aria-live="polite">
            {failed ? "Preview unavailable" : phase === "who" ? "One quick question" : (
              <>{ready ? "Meet" : "Making"} your <span>mini.</span></>
            )}
          </h1>
          {failed ? (
            <>
              <p role="alert">Your figure is saved. Reload the preview without using another try.</p>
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
                src={result.previewUrl}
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
              <div className="figure-offer md:[&_nav]:justify-start">
                <p className="product-detail" aria-live="polite" aria-atomic="true">
                  {product.includesFreeDownload && <strong>{product.name} · </strong>}
                  {product.detail}
                </p>
                {format === "Digital" ? (
                  <>
                    <form action={startCheckout}>
                      <input type="hidden" name="id" value={result.id} />
                      <BuyButton price={product.price} disabled={dirty || updating} />
                      <p role="status"><LockKeyhole size={13} aria-hidden />
                        {dirty ? "Update your box before checkout." : updating ? "Loading your updated preview…" : "One-time payment · Secure checkout by Stripe"}
                      </p>
                    </form>
                    {result.withdrawalNotice && (
                      <p className="figure-notice">Delivered instantly: the 14-day cancellation period ends once your figure is unlocked.</p>
                    )}
                  </>
                ) : (
                  <div className="physical-offer">
                    {/* Design only until the cart can handle shipping and the included PNG. */}
                    <button className="photo-button" type="button" disabled>
                      Add to cart · {product.price}
                    </button>
                    <p role="status">
                      {dirty ? "Update your box before ordering." : updating ? "Loading your updated preview…" : "Shipping charged separately"}
                    </p>
                  </div>
                )}
                <PurchaseInfo />
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
