import type { PortraitOptions } from "@/lib/portraitOptions";

/** What a portrait is sold as, a figure's sticker, and the ids of lib/gifts.ts. */
type Gift = PortraitOptions["product"] | "sticker" | "mug" | "glass" | "tshirt" | "hoodie" | "pillow" | "blanket" | "bowl" | "treat-jar";

/** One line drawing for each gift, in the style of the site's other icons. */
const DRAWINGS: Record<Gift, string> = {
  print: "M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM8 6h8v12H8z",
  tile: "M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM3 16l5-5 4 4 3-3 6 6",
  pillow: "M4 4c5 2 11 2 16 0-2 5-2 11 0 16-5-2-11-2-16 0 2-5 2-11 0-16z",
  mug: "M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z",
  tshirt: "M20.4 3.5 16 2a4 4 0 0 1-8 0L3.6 3.5a2 2 0 0 0-1.3 2.2l.6 3.5a1 1 0 0 0 1 .8H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.1a1 1 0 0 0 1-.8l.6-3.5a2 2 0 0 0-1.3-2.2z",
  hoodie: "M8 3.5 4 6 2.5 18H6v3h12v-3h3.5L20 6l-4-2.5M8 3.5C8 8 16 8 16 3.5 14 1.5 10 1.5 8 3.5zM9 16h6",
  glass: "M5 3h14l-1.600 16.200a2 2 0 0 1-2 1.800H8.600a2 2 0 0 1-2-1.800zM5.700 9.500h12.600",
  blanket: "M4 4c3-1.200 5 1 8 0s5-1 8 0v11.500L15.500 20c-2.500.8-4-.8-6.500 0-2 .6-3.500.4-5 0zM20 15.500c-2.500-.7-4.700 0-4.500 4.500",
  bowl: "M6 7h12l3 10.500a1 1 0 0 1-1 1.500H4a1 1 0 0 1-1-1.500zM6 7c0 2.500 12 2.500 12 0M6 7c0-2 12-2 12 0",
  "treat-jar": "M6 3h12a1 1 0 0 1 1 1v3H5V4a1 1 0 0 1 1-1zM6 7h12v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9.500 14h5",
  card: "M12 4v16M12 4l9 2v12l-9 2-9-2V6z",
  sticker: "M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5zM14.5 3v4.5a2 2 0 0 0 2 2H21M8 13h.01M16 13h.01M9.5 16.2s.9 1 2.5 1 2.5-1 2.5-1",
  digital: "M12 15V3M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5",
};

export default function GiftIcon({ gift, size = 26 }: { gift: Gift; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden>
      <path d={DRAWINGS[gift]} />
    </svg>
  );
}
