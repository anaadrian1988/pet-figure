import { useState } from "react";
import type { AccessoryPack } from "@/lib/presets";
import type { FigureFormat } from "@/lib/shop";
import { boxes } from "./figure/CollectorCard";
import Confetti from "./figure/Confetti";
import FigureProduct from "./figure/FigureProduct";
import { useSwipe } from "./figure/packShared";
import "./PreviewReveal.css";

type Props = {
  previewUrl?: string;
  alt: string;
  onReady: () => void;
  onError: () => void;
} & (
  | { kind: "figure"; photo?: string; pack: AccessoryPack; format: FigureFormat; onStep: (step: number) => void }
  | { kind: "portrait"; photo: string }
);

function TradingCard({ pack, photo }: { pack: AccessoryPack; photo: string }) {
  const [number, , , Badge] = boxes[pack.id];
  const [failed, setFailed] = useState(false);
  return (
    <div className="reveal-trading" aria-hidden>
      <span>Collector series</span>
      <div className="reveal-portrait">
        {failed ? <Badge size={56} /> : (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL
          <img src={photo} alt="" onError={() => setFailed(true)} />
        )}
      </div>
      <div className="reveal-seal"><Badge /></div>
      <strong style={{ fontSize: `${Math.min(10, 78 / pack.label.length)}cqw` }}>{pack.label}</strong>
      <span>Unboxd &nbsp;/&nbsp; No. {String(number).padStart(2, "0")}</span>
    </div>
  );
}

/** Keep the original in place until the actual watermarked preview has loaded. */
export default function PreviewReveal(props: Props) {
  const [revealed, setRevealed] = useState(!props.photo);
  const swipe = useSwipe((step) => {
    if (props.kind === "figure" && revealed) props.onStep(step);
  });
  const image = props.previewUrl && (
    // eslint-disable-next-line @next/next/no-img-element -- use the server's watermarked preview directly
    <img
      className="reveal-image"
      src={props.previewUrl}
      draggable={false}
      alt={props.alt}
      onLoad={() => {
        setRevealed(true);
        props.onReady();
      }}
      onError={props.onError}
    />
  );
  return (
    <div className="preview-reveal" data-kind={props.kind} data-ready={revealed} {...swipe}>
      {props.kind === "figure" ? props.photo && <TradingCard pack={props.pack} photo={props.photo} /> : (
        <div className="reveal-halo" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- local object URL */}
          <img src={props.photo} alt="" />
        </div>
      )}
      {props.kind === "figure" ? (
        <>
          {revealed && <Confetti />}
          <div className="product-square">
            <FigureProduct format={props.format}>{image}</FigureProduct>
          </div>
        </>
      ) : image}
    </div>
  );
}
