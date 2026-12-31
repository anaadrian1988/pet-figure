import { preload } from "react-dom";
import PackGallery from "@/components/figure/PackGallery";
import { notoSrc } from "@/components/NotoEmoji";
import { getPackExamples } from "@/lib/packExamples";
import { getPreset } from "@/lib/presets";

/** The pictures on the first screen of a phone: the box, its photo (CollectorCard.css, Biscuit.css) and the first packs. */
const FIRST_PICTURES = [
  "/home/product-action-figure.webp",
  "/home/biscuit-photo.webp",
  ...["wizard", "astronaut", "knight"].map((id) => notoSrc(getPreset(id)!.emoji)),
];

export default function ActionFigurePage() {
  // Next reads this page as soon as a link to it is in sight, so they are there before the tap.
  FIRST_PICTURES.forEach((src) => preload(src, { as: "image", fetchPriority: "low" }));
  return <PackGallery examples={getPackExamples()} />;
}
