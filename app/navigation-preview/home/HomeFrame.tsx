"use client";

export default function HomeFrame({ label, width, height }: { label: string; width: number; height: number }) {
  return (
    <iframe title={label} src="/" width={width} height={height}
      style={{ transform: `scale(tan(atan2(100cqw, ${width}px)))` }}
      onLoad={({ currentTarget }) => {
        const doc = currentTarget.contentDocument;
        const how = doc?.getElementById("how");
        if (!doc || !how) return;
        // Match a phone's full width before positioning the page for review.
        doc.documentElement.style.scrollbarWidth = "none";
        if (window.location.hash === "#how") how.scrollIntoView({ behavior: "instant" });
      }}
    />
  );
}
