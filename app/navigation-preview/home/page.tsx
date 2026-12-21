import { notFound } from "next/navigation";
import HomeFrame from "./HomeFrame";
import "../../my-designs/preview/preview.css";

export const metadata = { title: "Homepage · Local preview", robots: { index: false } };

export default function HomePreview() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="picker-review">
      <h1>Home<span>page</span></h1>
      <p className="mt-2 text-sm font-medium">
        Try Create a gift in either header. Scroll up to the product cards to see the button disappear.
      </p>
      <div className="picker-review-pair">
        {[[1280, 900], [390, 844]].map(([width, height]) => {
          const label = width === 390 ? "Phone" : "Desktop";
          return (
            <section key={width}>
              <h2>{label} · {width}px</h2>
              <div style={{ aspectRatio: width / height }}>
                <HomeFrame label={label} width={width} height={height} />
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
