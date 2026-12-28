import type { Metadata } from "next";
import PortraitGallery from "@/components/portrait/PortraitGallery";

export const metadata: Metadata = {
  title: "Portraits from your photo · Unboxd",
  description: "Royal, superhero, cartoon or the real photo. One framed print or a wall of tiles, of pets, people or everyone together.",
  // Out of search engines until the pictures are real (lib/portraitPictures.ts).
  robots: { index: false },
};

export default function PortraitsPage() {
  return <PortraitGallery />;
}
