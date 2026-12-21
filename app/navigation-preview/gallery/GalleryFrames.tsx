"use client";

export default function GalleryFrames() {
  return (
    <div className="picker-review-pair">
      {[[1280, 900], [390, 844]].map(([width, height]) => {
        const label = width === 390 ? "Phone" : "Desktop";
        return (
          <section key={width}>
            <h2>{label} · {width}px</h2>
            <div style={{ aspectRatio: width / height }}>
              <iframe title={label} src="/action-figure" width={width} height={height}
                style={{ transform: `scale(tan(atan2(100cqw, ${width}px)))` }}
                onLoad={({ currentTarget }) => {
                  const doc = currentTarget.contentDocument;
                  if (!doc) return;
                  // Keep the full device width without changing React's root attributes.
                  const style = doc.createElement("style");
                  style.textContent = "html { scrollbar-width: none; }";
                  doc.head.append(style);
                }}
              />
            </div>
          </section>
        );
      })}
    </div>
  );
}
