import { notFound } from "next/navigation";
import GalleryFrames from "./GalleryFrames";
import "../../my-designs/preview/preview.css";

export const metadata = { title: "Action figure gallery · Local preview", robots: { index: false } };

export default function GalleryPreview() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="picker-review">
      <h1>Action figure <span>gallery</span></h1>
      <p className="mt-2 text-sm font-medium">Use the arrows in either view to compare pack colours.</p>
      <GalleryFrames />
    </main>
  );
}
