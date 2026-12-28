"use client";

import { Check, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buyBar } from "@/components/buyBar";
import { addPortrait } from "@/lib/portraitCart";
import { thumbnail } from "@/lib/portraitPictures";
import type { PortraitTheme } from "@/lib/portraits";
import { BackToWall, FrameChoice, FRAMES } from "./choices";
import { Framed, type FrameColour } from "./Wall";

/** The choice for a pack: every scene large, all of them added from the start, and one tap leaves one out. */
export default function ChooseTiles({ theme, pictures, price }: { theme: Extract<PortraitTheme, { kind: "pack" }>; pictures: readonly string[]; price: string }) {
  const router = useRouter();
  const [left, setLeft] = useState<ReadonlySet<number>>(new Set());
  const [frame, setFrame] = useState<FrameColour>("black");
  const [adding, setAdding] = useState(false);
  const count = pictures.length - left.size;
  const tiles = `${count} ${count === 1 ? "tile" : "tiles"}`;

  const toggle = (i: number) => setLeft((now) => {
    const next = new Set(now);
    if (!next.delete(i)) next.add(i);
    return next;
  });

  async function add() {
    setAdding(true);
    const chosen = pictures.map((src, i) => ({ src, scene: theme.scenes[i].label })).filter((_, i) => !left.has(i));
    addPortrait({
      themeId: theme.id,
      name: theme.name,
      detail: `${tiles}, 20 × 20 cm, ${FRAMES[frame].name.toLowerCase()} frame`,
      scenes: chosen.map(({ scene }) => scene),
      pictures: await Promise.all(chosen.slice(0, 4).map(({ src }) => thumbnail(src))),
    });
    router.push("/cart");
  }

  return (
    <div className="relative mx-auto max-w-[860px] px-4 pb-[170px] md:pb-0">
      <BackToWall />
      <div className="text-center">
        <h1 className="font-display text-[clamp(14px,4.5vw,18px)]/[1.2] max-md:pointer-events-none max-md:absolute max-md:inset-x-0 max-md:top-0 max-md:grid max-md:h-11 max-md:place-items-center md:text-[30px]/[1.2]"><span>Choose your <span className="text-toy-red">tiles</span></span></h1>
        <p className="text-[13px] font-medium text-[#494640] md:mt-1.5 md:text-[16px]">20 × 20 cm each. Sticks on, no nails needed.</p>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-3.5 gap-y-5 md:mt-7 md:grid-cols-3 md:gap-x-7 md:gap-y-8">
        {pictures.map((src, i) => {
          const added = !left.has(i);
          return (
            <li key={i}>
              {/* The tile sets its own size from the column: 20 cm is the whole width. */}
              <button type="button" aria-pressed={added} aria-label={theme.scenes[i].label} onClick={() => toggle(i)} className="block w-full text-center [container-type:inline-size]">
                <span className={`block transition-opacity duration-200 [--cm:5cqw] ${added ? "" : "opacity-35"}`}>
                  <Framed picture={{ src }} width={20} height={20} frame={frame} />
                </span>
                <span className="mt-2 block truncate text-[13px] font-bold md:text-[15px]">{theme.scenes[i].label}</span>
                <span className={`mx-auto mt-1.5 flex h-9 w-fit items-center gap-1.5 rounded-full px-4 text-[13px] font-bold ${added ? "bg-ink text-white" : "bg-white shadow-[inset_0_0_0_1.5px_#14141433]"}`}>
                  {added ? <><Check size={15} strokeWidth={3} aria-hidden /> Added</> : <><Plus size={15} strokeWidth={3} aria-hidden /> Add</>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className={`${buyBar} md:sticky md:bottom-0 md:z-20 md:-mx-6 md:mt-8 md:bg-cream md:px-6 md:py-4`}>
        <div className="mb-1 flex items-center justify-between md:mb-2">
          <FrameChoice colours={["black", "white"]} value={frame} onChange={setFrame} />
          <p className="text-[14px] font-medium text-[#54504a]">{price} per tile</p>
        </div>
        <button type="button" disabled={!count || adding} onClick={add} className="photo-button disabled:opacity-40">
          {count ? `Add ${tiles} · ${price}` : "Add a tile"}
        </button>
      </div>
    </div>
  );
}
