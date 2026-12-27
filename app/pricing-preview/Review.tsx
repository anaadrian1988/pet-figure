"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

const choices = [
  ["gift", "A · By gift", "Switch gift types to see the formats for each design."],
  ["all", "B · All prices", "Compare all three collections on one page. Scroll inside the phone for the full list."],
  ["popup", "Popup position", "Compare the old centre position with the new 54px lift on a 900px screen. The phone sheet stays at the bottom."],
] as const;

function PopupFrame({ raised }: { raised: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    function showComparison() {
      const doc = element?.contentDocument;
      const dialog = doc?.querySelector<HTMLDialogElement>(".gift-picker");
      if (!doc || !dialog || dialog.open) return;
      doc.documentElement.style.scrollbarWidth = "none";
      doc.defaultView?.scrollTo({ top: doc.documentElement.scrollHeight, behavior: "instant" });
      // Only change the position inside this comparison. Keep the dialog's own animation.
      if (!raised) dialog.style.bottom = "0px";
      dialog.showModal();
    }
    // On a direct link the nested homepage can finish loading before hydration.
    element.addEventListener("load", showComparison);
    if (element.contentDocument?.readyState === "complete") showComparison();
    return () => element.removeEventListener("load", showComparison);
  }, [raised]);

  return (
    <iframe ref={frame} title={raised ? "Raised popup" : "Centred popup"} src="/" width={1280} height={900}
      style={{ transform: "scale(tan(atan2(100cqw, 1280px)))" }}
    />
  );
}

export default function Review() {
  const view = useSearchParams().get("view");
  const [choice, , description] = choices.find(([id]) => id === view) ?? choices[0];
  const popup = choice === "popup";
  const src = choice === "gift" ? "/pricing-preview/sample" : "/pricing-preview/sample?all";
  return (
    <main className="picker-review price-review">
      <h1>Unboxd <span>preview</span></h1>
      <nav aria-label="Compare layouts" className="review-switch">
        {choices.map(([id, label]) => <Link key={id} href={`/pricing-preview?view=${id}`}
          aria-current={id === choice ? "page" : undefined}>{label}</Link>)}
      </nav>
      <p>{description} {!popup && <strong>All $00 amounts are placeholders.</strong>}</p>
      {popup ? (
        <div className="picker-review-pair review-popups">
          {[false, true].map((raised) => (
            <section key={String(raised)}>
              <h2>{raised ? "Current · 44% down the screen" : "Previous · 50% down the screen"}</h2>
              <div style={{ aspectRatio: "1280 / 900" }}><PopupFrame raised={raised} /></div>
            </section>
          ))}
        </div>
      ) : (
        <div key={src} className="picker-review-pair">
          {[[1280, 844], [390, 844]].map(([width, height]) => {
            const device = width === 390 ? "Phone" : "Desktop";
            return (
              <section key={width}>
                <h2>{device} · {width}px</h2>
                <div style={{ aspectRatio: width / height }}>
                  <iframe title={device} src={src} width={width} height={height}
                    style={{ transform: `scale(tan(atan2(100cqw, ${width}px)))` }} />
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
