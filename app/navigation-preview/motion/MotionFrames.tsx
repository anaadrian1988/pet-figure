"use client";

import { useEffect, useRef, useState } from "react";

const sizes = [[1280, 900], [390, 844]] as const;

function showFooter(frame: HTMLIFrameElement) {
  const doc = frame.contentDocument;
  if (!doc || doc.location.pathname !== "/refunds" || doc.readyState !== "complete") return;
  // Keep the frame at full width without changing React's server-rendered html attributes.
  if (!doc.getElementById("motion-frame-style")) {
    const style = doc.createElement("style");
    style.id = "motion-frame-style";
    style.textContent = "html { scrollbar-width: none } nextjs-portal { display: none }";
    doc.head.appendChild(style);
  }
  doc.defaultView?.scrollTo({ top: doc.documentElement.scrollHeight, behavior: "instant" });
}

export default function MotionFrames() {
  const pair = useRef<HTMLDivElement>(null);
  const [reset, setReset] = useState(0);

  // An embedded page can finish loading before the parent attaches its load handler.
  useEffect(() => { pair.current?.querySelectorAll("iframe").forEach(showFooter); }, []);

  function follow(hash: string) {
    // Click the shop's own links so this exercises the actual router and scroll behaviour.
    for (const frame of pair.current?.querySelectorAll("iframe") ?? []) {
      const links = frame.contentDocument?.querySelectorAll<HTMLAnchorElement>(`.site-header a[href="/#${hash}"]`);
      Array.from(links ?? []).find((link) => link.getClientRects().length)?.click();
    }
  }

  return (
    <>
      <div className="motion-controls">
        <button onClick={() => setReset((value) => value + 1)}>Back to Refunds</button>
        <button onClick={() => follow("how")}>How it works</button>
        <button onClick={() => follow("pricing")}>Pricing</button>
        <button onClick={() => follow("faq")}>FAQ</button>
      </div>
      <div className="picker-review-pair" ref={pair}>
        {sizes.map(([width, height]) => {
          const label = width === 390 ? "Phone" : "Desktop";
          return (
            <section key={width}>
              <h2>{label} · {width}px</h2>
              <div style={{ aspectRatio: width / height }}>
                <iframe key={reset} title={label} src="/refunds" width={width} height={height}
                  style={{ transform: `scale(tan(atan2(100cqw, ${width}px)))` }}
                  onLoad={({ currentTarget }) => showFooter(currentTarget)}
                />
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
