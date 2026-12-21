import { notFound } from "next/navigation";
import "./preview.css";

export const metadata = { title: "New design · Local preview", robots: { index: false } };

/** Temporary side-by-side review. Both frames run the actual My Designs page. */
export default function PickerPreview() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="picker-review">
      <h1>New <span>design</span></h1>
      <div className="picker-review-pair">
        {[[1280, 900], [390, 844]].map(([width, height]) => {
          const label = width === 390 ? "Phone" : "Desktop";
          return (
            <section key={width}>
              <h2>{label} · {width}px</h2>
              <div style={{ aspectRatio: width / height }}>
                <iframe title={label} src="/my-designs?new-design" width={width} height={height}
                  style={{ transform: `scale(tan(atan2(100cqw, ${width}px)))` }} />
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
