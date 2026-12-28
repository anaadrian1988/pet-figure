import type { Metadata } from "next";
import PortraitGallery from "@/components/portrait/PortraitGallery";

export const metadata: Metadata = {
  title: "Portraits from your photo · Unboxd",
  description: "Royal, superhero, cartoon or the real photo. One framed print or a wall of tiles, of pets, people or everyone together.",
};

export default function PortraitsPage() {
  return <PortraitGallery />;
}
