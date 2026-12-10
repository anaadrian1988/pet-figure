/**
 * Mobile-adaptive Phosphor-retro GiftShelf:
 * - Desktop (`sm+`): One wide oak shelf holding all 6 large gifts
 *   (`Figure`, `Pillow`, `Mug`, `T-shirt`, `Storybook`, `Hoodie`).
 * - Mobile (`< sm`): Splits cleanly into TWO stacked 3-item oak shelves
 *   (`Figure · Pillow · Mug` on top, `T-shirt · Storybook · More` below),
 *   so every item stays ~2x larger (~95-105px wide) instead of shrinking into tiny icons!
 */

const INK = "#141414";
const u = (n: number) => `calc(var(--u) * ${n})`;
const DROP = "[filter:drop-shadow(2.5px_2.5px_0_#141414)_drop-shadow(0_8px_7px_rgba(70,45,20,0.26))]";

function PhFigure({ size = 78 }: { size?: number }) {
  return (
    <svg viewBox="20 8 216 264" style={{ width: u(size), height: "auto", display: "block" }} className={DROP} aria-hidden>
      <rect x="24" y="12" width="208" height="256" rx="28" fill="#ffd60a" stroke={INK} strokeWidth="8" />
      <path
        d="M24 40 A28 28 0 0 1 52 12 H204 A28 28 0 0 1 232 40 V78 L128 98 L24 78 Z"
        fill="#e5262e"
        stroke={INK}
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <line x1="100" y1="42" x2="156" y2="42" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <rect x="52" y="110" width="152" height="132" rx="30" fill="#fff" stroke={INK} strokeWidth="7.5" />
      {/* Phosphor `dog-thin` centered inside */}
      <g transform="translate(64, 114) scale(0.5)">
        <path d="M208 120.38V184a32 32 0 0 1-32 32H80a32 32 0 0 1-32-32v-63.62L104 48h48Z" fill="#f3b36b" />
        <path d="M28 126l16.43-88L98 52L52 122Z" fill="#b06d35" />
        <path d="M228 126l-16.43-88L158 52L204 122Z" fill="#b06d35" />
        <path
          fill={INK}
          d="M100 140a8 8 0 1 1-8-8a8 8 0 0 1 8 8m64 8a8 8 0 1 0-8-8a8 8 0 0 0 8 8m64.94-9.11a12.1 12.1 0 0 1-5 1.11a11.83 11.83 0 0 1-9.35-4.62l-2.59-3.29V184a36 36 0 0 1-36 36H80a36 36 0 0 1-36-36v-51.91l-2.53 3.27A11.88 11.88 0 0 1 32.1 140a12.1 12.1 0 0 1-5-1.11a11.82 11.82 0 0 1-6.84-13.14l16.42-88a12 12 0 0 1 14.7-9.43h.16L104.58 44h46.84l53.08-15.6h.16a12 12 0 0 1 14.7 9.43l16.42 88a11.81 11.81 0 0 1-6.84 13.06M97.25 50.18L49.34 36.1a4.2 4.2 0 0 0-.92-.1a4 4 0 0 0-3.92 3.26l-16.42 88a4 4 0 0 0 7.08 3.22ZM204 121.75L150 52h-44l-54 69.75V184a28 28 0 0 0 28 28h44v-18.34l-14.83-14.83a4 4 0 0 1 5.66-5.66L128 186.34l13.17-13.17a4 4 0 0 1 5.66 5.66L132 193.66V212h44a28 28 0 0 0 28-28Zm23.92 5.48l-16.42-88a4 4 0 0 0-4.84-3.16l-47.91 14.11l62.11 80.28a4 4 0 0 0 7.06-3.23"
        />
      </g>
    </svg>
  );
}

function PhPillow({ size = 78 }: { size?: number }) {
  return (
    <svg viewBox="1.8 2.8 20.4 17.6" style={{ width: u(size), height: "auto", display: "block" }} className={DROP} aria-hidden>
      <path
        fill="#ffadc6"
        stroke={INK}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="0.72"
        d="M21.699 16.607c.481.934.28 2.088-.486 2.79c-.767.703-1.9.77-2.74.165a48 48 0 0 1-12.946 0a2.16 2.16 0 0 1-2.74-.165a2.345 2.345 0 0 1-.486-2.79a41.7 41.7 0 0 1 0-9.163a2.346 2.346 0 0 1 .433-2.856a2.16 2.16 0 0 1 2.793-.145a48 48 0 0 1 12.946 0a2.16 2.16 0 0 1 2.793.145c.78.726.961 1.918.433 2.856a41.7 41.7 0 0 1 0 9.163Z"
      />
      <g transform="translate(6.9, 6.6) scale(0.04)">
        <circle cx="44" cy="108" r="20" fill="#fff6e5" />
        <circle cx="92" cy="60" r="20" fill="#fff6e5" />
        <circle cx="164" cy="60" r="20" fill="#fff6e5" />
        <circle cx="212" cy="108" r="20" fill="#fff6e5" />
        <path
          d="M185.18 152.36a39.32 39.32 0 0 1-18.77-23.52a40 40 0 0 0-76.82 0a39.3 39.3 0 0 1-18.73 23.51A36 36 0 0 0 102 217.17a68.14 68.14 0 0 1 51.95 0a36 36 0 0 0 31.23-64.79Z"
          fill="#fff6e5"
        />
        <path
          fill={INK}
          d="M212 84a24 24 0 1 0 24 24a24 24 0 0 0-24-24m0 40a16 16 0 1 1 16-16a16 16 0 0 1-16 16M68 108a24 24 0 1 0-24 24a24 24 0 0 0 24-24m-24 16a16 16 0 1 1 16-16a16 16 0 0 1-16 16m48-40a24 24 0 1 0-24-24a24 24 0 0 0 24 24m0-40a16 16 0 1 1-16 16a16 16 0 0 1 16-16m72 40a24 24 0 1 0-24-24a24 24 0 0 0 24 24m0-40a16 16 0 1 1-16 16a16 16 0 0 1 16-16m21.18 108.36a39.32 39.32 0 0 1-18.77-23.52a40 40 0 0 0-76.82 0a39.3 39.3 0 0 1-18.73 23.51A36 36 0 0 0 102 217.17a68.14 68.14 0 0 1 51.95 0a36 36 0 0 0 31.23-64.79ZM168 212a27.8 27.8 0 0 1-11-2.23a76.16 76.16 0 0 0-58.11 0A27.7 27.7 0 0 1 88 212a28 28 0 0 1-13.29-52.65a47.23 47.23 0 0 0 22.56-28.29a32 32 0 0 1 61.46 0a47.26 47.26 0 0 0 22.6 28.3A28 28 0 0 1 168 212"
        />
      </g>
    </svg>
  );
}

function PhMug({ size = 80 }: { size?: number }) {
  return (
    <svg viewBox="24 18 224 204" style={{ width: u(size), height: "auto", display: "block" }} className={DROP} aria-hidden>
      <path d="M208 88v48a88 88 0 0 1-51.3 80H83.3A88 88 0 0 1 32 136V88Z" fill="#fff" />
      <rect x="32" y="88" width="176" height="28" fill="#e5262e" />
      <line x1="32" y1="116" x2="208" y2="116" stroke={INK} strokeWidth="7" />
      <path
        fill={INK}
        d="M84 56V24a4 4 0 0 1 8 0v32a4 4 0 0 1-8 0m36 4a4 4 0 0 0 4-4V24a4 4 0 0 0-8 0v32a4 4 0 0 0 4 4m32 0a4 4 0 0 0 4-4V24a4 4 0 0 0-8 0v32a4 4 0 0 0 4 4m92 60v8a36 36 0 0 1-36 36h-.41a92.53 92.53 0 0 1-35.76 48H208a4 4 0 0 1 0 8H32a4 4 0 0 1 0-8h36.17A92.34 92.34 0 0 1 28 136V88a4 4 0 0 1 4-4h176a36 36 0 0 1 36 36m-40 16V92H36v44a84.28 84.28 0 0 0 48.21 76h71.58A84.28 84.28 0 0 0 204 136m32-16a28 28 0 0 0-24-27.71V136a91.8 91.8 0 0 1-2.2 19.94A28 28 0 0 0 236 128Z"
      />
    </svg>
  );
}

function PhTShirt({ size = 84 }: { size?: number }) {
  return (
    <svg viewBox="2 32 252 190" style={{ width: u(size), height: "auto", display: "block" }} className={DROP} aria-hidden>
      <path d="M64 40h32a32 32 0 0 0 64 0h32v170a6 6 0 0 1-6 6H70a6 6 0 0 1-6-6Z" fill="#ffd60a" />
      <path
        d="m247.11 78.77l-19.27 36.81a8.44 8.44 0 0 1-7.5 4.42H192V40l51.78 28.25a7.81 7.81 0 0 1 3.33 10.52m-238.22 0l19.27 36.81a8.44 8.44 0 0 0 7.5 4.42H64V40L12.22 68.25a7.81 7.81 0 0 0-3.33 10.52"
        fill="#e5262e"
      />
      <path
        fill={INK}
        d="m245.68 64.73l-51.77-28.24A4 4 0 0 0 192 36h-32a4 4 0 0 0-4 4a28 28 0 0 1-56 0a4 4 0 0 0-4-4H64a4 4 0 0 0-1.9.5L10.32 64.73a11.79 11.79 0 0 0-5 15.89l19.28 36.81a12.37 12.37 0 0 0 11 6.57H60v84a12 12 0 0 0 12 12h112a12 12 0 0 0 12-12v-84h24.33a12.37 12.37 0 0 0 11-6.57l19.28-36.81a11.79 11.79 0 0 0-4.93-15.89M35.67 116a4.46 4.46 0 0 1-4-2.28L12.44 76.91a3.79 3.79 0 0 1 1.71-5.15L60 46.74V116ZM188 208a4 4 0 0 1-4 4H72a4 4 0 0 1-4-4V44h24.22a36 36 0 0 0 71.56 0H188Zm55.56-131.09l-19.27 36.81a4.46 4.46 0 0 1-4 2.28H196V46.74l45.85 25a3.79 3.79 0 0 1 1.71 5.17"
      />
    </svg>
  );
}

function PhStorybook({ size = 82 }: { size?: number }) {
  return (
    <svg viewBox="16 48 224 186" style={{ width: u(size), height: "auto", display: "block" }} className={DROP} aria-hidden>
      <path d="M128 88a32 32 0 0 0-32-32H24v144h72a32 32 0 0 1 32 32Z" fill="#fff6e5" />
      <path d="M232 56v144h-72a32 32 0 0 0-32 32V88a32 32 0 0 1 32-32Z" fill="#c6ebd4" />
      <path
        fill={INK}
        d="M232 52h-72a36 36 0 0 0-32 19.54A36 36 0 0 0 96 52H24a4 4 0 0 0-4 4v144a4 4 0 0 0 4 4h72a28 28 0 0 1 28 28a4 4 0 0 0 8 0a28 28 0 0 1 28-28h72a4 4 0 0 0 4-4V56a4 4 0 0 0-4-4M96 196H28V60h68a28 28 0 0 1 28 28v121.4A35.94 35.94 0 0 0 96 196m132 0h-68a35.94 35.94 0 0 0-28 13.41V88a28 28 0 0 1 28-28h68ZM160 92h40a4 4 0 0 1 0 8h-40a4 4 0 0 1 0-8m44 36a4 4 0 0 1-4 4h-40a4 4 0 0 1 0-8h40a4 4 0 0 1 4 4m0 32a4 4 0 0 1-4 4h-40a4 4 0 0 1 0-8h40a4 4 0 0 1 4 4"
      />
      <polygon
        points="72,100 77,114 92,115 80,124 84,138 72,130 60,138 64,124 52,115 67,114"
        fill="#ffd60a"
        stroke={INK}
        strokeWidth="7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhHoodie({ size = 84 }: { size?: number }) {
  return (
    <svg viewBox="16 32 224 190" style={{ width: u(size), height: "auto", display: "block" }} className={DROP} aria-hidden>
      <path
        d="m231.72 131.51l-21.44 78.59a8 8 0 0 1-7.71 5.9H176a8 8 0 0 1-8-8v-24H88v24a8 8 0 0 1-8 8H53.43a8 8 0 0 1-7.71-5.9l-21.44-78.59a8 8 0 0 1 1.06-6.51L72 55l56 33l56-33l46.66 70a8 8 0 0 1 1.06 6.51"
        fill="#5aa9e6"
      />
      <polygon points="84,42 172,42 180,54 128,85 76,54" fill="#ffd60a" />
      <path
        fill={INK}
        d="m234 122.75l-54.29-81.41a12 12 0 0 0-10-5.34H86.27a12 12 0 0 0-10 5.34L22 122.75a12 12 0 0 0-1.6 9.82l21.44 78.59A12 12 0 0 0 53.43 220H80a12 12 0 0 0 12-12v-20h72v20a12 12 0 0 0 12 12h26.57a12 12 0 0 0 11.57-8.84l21.44-78.59a12 12 0 0 0-1.58-9.82M80 180a4 4 0 0 1-4-4V62l32 18.86V136a4 4 0 0 0 8 0V85.57l10 5.88a4 4 0 0 0 4.06 0l10-5.88V128a4 4 0 0 0 8 0V80.85L180 62v114a4 4 0 0 1-4 4Zm2.94-134.22A4 4 0 0 1 86.27 44h83.46a4 4 0 0 1 3.33 1.78l5.27 7.91L128 83.36L77.67 53.69ZM84 208a4 4 0 0 1-4 4H53.43a4 4 0 0 1-3.85-2.95l-21.44-78.59a4 4 0 0 1 .53-3.27L68 68.2V176a12 12 0 0 0 12 12h4Zm143.86-77.54l-21.44 78.59a4 4 0 0 1-3.85 2.95H176a4 4 0 0 1-4-4v-20h4a12 12 0 0 0 12-12V68.2l39.33 59a4 4 0 0 1 .53 3.26"
      />
    </svg>
  );
}

function PhGiftMore({ size = 76 }: { size?: number }) {
  return (
    <svg viewBox="24 16 208 200" style={{ width: u(size), height: "auto", display: "block" }} className={DROP} aria-hidden>
      <path d="M208 124v76a8 8 0 0 1-8 8H56a8 8 0 0 1-8-8v-76Z" fill="#ffd60a" />
      <rect x="32" y="80" width="192" height="44" rx="8" fill="#e5262e" />
      <path
        fill={INK}
        d="M216 76h-49.19a50.5 50.5 0 0 0 12.63-8A25.53 25.53 0 0 0 188 49.44A28.62 28.62 0 0 0 158.56 20A25.53 25.53 0 0 0 140 28.56c-5.91 6.67-9.63 15.36-12 23.69c-2.35-8.33-6.07-17-12-23.69A25.53 25.53 0 0 0 97.44 20A28.62 28.62 0 0 0 68 49.44A25.53 25.53 0 0 0 76.56 68a50.5 50.5 0 0 0 12.63 8H40a12 12 0 0 0-12 12v32a12 12 0 0 0 12 12h4v68a12 12 0 0 0 12 12h144a12 12 0 0 0 12-12v-68h4a12 12 0 0 0 12-12V88a12 12 0 0 0-12-12m-70-42.14A17.6 17.6 0 0 1 158.8 28h.61A20.62 20.62 0 0 1 180 49.2a17.6 17.6 0 0 1-5.86 12.8c-12.09 10.7-33.07 13.21-42 13.79c.62-8.86 3.12-29.79 13.86-41.93M76 49.2A20.62 20.62 0 0 1 96.59 28h.61a17.6 17.6 0 0 1 12.8 5.86c10.71 12.09 13.21 33.07 13.79 42c-8.89-.58-29.87-3.09-42-13.79A17.6 17.6 0 0 1 76 49.2M36 120V88a4 4 0 0 1 4-4h84v40H40a4 4 0 0 1-4-4m16 80v-68h72v72H56a4 4 0 0 1-4-4m152 0a4 4 0 0 1-4 4h-68v-72h72Zm16-80a4 4 0 0 1-4 4h-84V84h84a4 4 0 0 1 4 4Z"
      />
    </svg>
  );
}

type ShelfEntry = {
  label: string;
  item: React.ReactNode;
  bracket?: "after" | "before";
};

const DESKTOP_ITEMS: ShelfEntry[] = [
  { label: "Figure", item: <PhFigure />, bracket: "after" },
  { label: "Pillow", item: <PhPillow /> },
  { label: "Mug", item: <PhMug /> },
  { label: "T-shirt", item: <PhTShirt /> },
  { label: "Storybook", item: <PhStorybook /> },
  { label: "Hoodie", item: <PhHoodie />, bracket: "before" },
];

const MOBILE_ROW_1: ShelfEntry[] = [
  { label: "Figure", item: <PhFigure />, bracket: "after" },
  { label: "Pillow", item: <PhPillow /> },
  { label: "Mug", item: <PhMug />, bracket: "before" },
];

const MOBILE_ROW_2: ShelfEntry[] = [
  { label: "T-shirt", item: <PhTShirt />, bracket: "after" },
  { label: "Storybook", item: <PhStorybook /> },
  { label: "More", item: <PhGiftMore />, bracket: "before" },
];

function ShelfPlank({ entries, gapUnits }: { entries: ShelfEntry[]; gapUnits: number }) {
  const gapMiddle = `calc(100% + ${u(gapUnits / 2)} - 5px)`;
  return (
    <div className="relative pb-[44px]">
      <div className="flex items-end justify-center" style={{ gap: u(gapUnits), paddingTop: u(8) }}>
        {entries.map(({ label, item, bracket }) => (
          <div key={label} className="relative flex flex-none items-end">
            {item}

            {bracket && (
              <div
                className="absolute top-[calc(100%+18px)] h-3 w-2.5 bg-ink"
                style={
                  bracket === "after"
                    ? { left: gapMiddle, clipPath: "polygon(0 0, 100% 0, 0 100%)" }
                    : { right: gapMiddle, clipPath: "polygon(0 0, 100% 0, 100% 100%)" }
                }
              />
            )}

            <div className="absolute left-1/2 top-[calc(100%+18px)] flex -translate-x-1/2 flex-col items-center">
              <div className="h-[9px] w-[1.5px] bg-ink" />
              <div className="whitespace-nowrap rounded-[4px] border-2 border-ink bg-toy-yellow px-2 py-px text-[10px] font-black shadow-[2px_2px_0_#141414]">
                {label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Simple, clean oak shelf board */}
      <div
        className="relative h-[18px] rounded-[4px] border-[3px] border-ink shadow-[0_5px_0_#141414] [filter:drop-shadow(0_10px_8px_rgba(70,45,20,0.34))]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.26) 0 3px, transparent 3px), repeating-linear-gradient(90deg,#c98a4b 0 32px,#bf7f40 32px 36px,#cf9457 36px 68px)",
        }}
      />
    </div>
  );
}

export default function GiftShelf() {
  return (
    <section
      className="mx-auto mt-6 max-w-5xl px-4 sm:mt-8 sm:px-6"
      aria-label="Gifts we make: figure, pillow, mug, T-shirt, storybook and hoodie"
    >
      {/* Mobile (< sm): Two spacious 3-item shelves scaling across the full mobile width */}
      <div
        className="space-y-4 [--u:min(1.5px,calc(100cqw/290))] [container-type:inline-size] sm:hidden"
        aria-hidden
      >
        <ShelfPlank entries={MOBILE_ROW_1} gapUnits={22} />
        <ShelfPlank entries={MOBILE_ROW_2} gapUnits={22} />
      </div>

      {/* Desktop (sm+): Single wide 6-item shelf */}
      <div
        className="hidden [--u:min(1.38px,calc(100cqw/590))] [container-type:inline-size] sm:block"
        aria-hidden
      >
        <ShelfPlank entries={DESKTOP_ITEMS} gapUnits={18} />
      </div>
    </section>
  );
}
