import { notFound } from "next/navigation";
import "../my-designs/preview/preview.css";

export const metadata = { title: "Navigation · Local preview", robots: { index: false } };

function Devices({ footer = false }: { footer?: boolean }) {
  const frames = footer ? [[1280, 420], [390, 600]] : [[1280, 693], [390, 650]];
  return (
    <div className="picker-review-pair">
      {frames.map(([width, height]) => {
        const label = width === 390 ? "Phone" : "Desktop";
        return (
          <section key={width}>
            <h2>{label} {footer ? "footer" : "menu"} · {width}px</h2>
            <div style={{ aspectRatio: width / height }}>
              <iframe
                title={`${label} ${footer ? "footer" : "menu"}`}
                src={footer ? "/navigation-preview/footer" : "/navigation-preview/sample"}
                width={width}
                height={height}
                style={{ transform: `scale(tan(atan2(100cqw, ${width}px)))` }}
              />
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default function NavigationPreview() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="picker-review">
      <h1>Navigation <span>preview</span></h1>
      <p className="mt-2 text-sm font-medium">
        Try the menus and social icons below. The badges show 6 sample designs and 2 sample cart items.
      </p>
      <Devices />
      <Devices footer />
    </main>
  );
}
