"use client";

import Link from "next/link";
import { itemsFor } from "@/lib/catalogue";
import { useCountry } from "@/lib/useCountry";
import { Check, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { buyBar } from "@/components/buyBar";
import { addPortrait } from "@/lib/portraitCart";
import { thumbnail } from "@/lib/portraitPictures";
import type { PortraitTheme } from "@/lib/portraits";
import { type ChoiceProps, PreviewNotice, BackToWall, FrameChoice, FRAMES } from "./choices";
import EditPicture from "./EditPicture";
import { Framed } from "./Wall";

/** The choice for a pack: every scene large, all of them added from the start, and one tap leaves one out. */
export default function ChooseTiles({ theme, pictures: sources, options, change, guess }: ChoiceProps & { theme: Extract<PortraitTheme, { kind: "pack" }>; pictures: readonly string[] }) {
  const pictures = sources.map((src, i) => options.edits[i]?.src ?? src);
  const router = useRouter();
  const location = use(guess);
  const country = useCountry(location);
  const available = itemsFor("portrait", country).some(({ id }) => id === "portrait-tile");
  const { omitted, frame } = options;
  const [adding, setAdding] = useState(false);
  const count = pictures.length - omitted.length;
  const tiles = `${count} ${count === 1 ? "tile" : "tiles"}`;

  const toggle = (i: number) => change({
    omitted: omitted.includes(i) ? omitted.filter((index) => index !== i) : [...omitted, i],
  });

  async function add() {
    setAdding(true);
    const chosen = pictures.map((src, i) => ({ src, scene: theme.scenes[i].label })).filter((_, i) => !omitted.includes(i));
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
    <div className="relative mx-auto max-w-[860px] px-4 pb-[205px] md:pb-0">
      <BackToWall />
      <div className="text-center">
        <h1 className="font-display text-[clamp(14px,4.5vw,18px)]/[1.2] max-md:pointer-events-none max-md:absolute max-md:inset-x-0 max-md:top-0 max-md:grid max-md:h-11 max-md:place-items-center md:text-[30px]/[1.2]"><span>Choose your <span className="text-toy-red">tiles</span></span></h1>
        <p className="text-[13px] font-medium text-[#494640] md:mt-1.5 md:text-[16px]">20 × 20 cm each. Sticks on, no nails needed.</p>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-3.5 gap-y-5 md:mt-7 md:grid-cols-3 md:gap-x-7 md:gap-y-8">
        {pictures.map((src, i) => {
          const added = !omitted.includes(i);
          return (
            <li key={i} className="relative scroll-mb-[204px]">
              {/* The tile sets its own size from the column: 20 cm is the whole width. */}
              <button type="button" aria-pressed={added} aria-label={theme.scenes[i].label} onClick={() => toggle(i)} className="block w-full scroll-mb-[204px] text-center [container-type:inline-size]">
                <span className={`block transition-opacity duration-200 [--cm:5cqw] ${added ? "" : "opacity-35"}`}>
                  <Framed picture={{ src }} width={20} height={20} frame={frame} />
                </span>
                <span className="mt-2 block truncate text-[13px] font-bold md:text-[15px]">{theme.scenes[i].label}</span>
                <span className={`mt-1.5 mr-auto ml-[calc((100%-140px)/2)] flex h-11 w-[92px] items-center justify-center gap-1.5 rounded-full text-[13px] font-bold ${added ? "bg-ink text-white" : "bg-white shadow-[inset_0_0_0_1.5px_#14141433]"}`}>
                  {added ? <><Check size={15} strokeWidth={3} aria-hidden /> Added</> : <><Plus size={15} strokeWidth={3} aria-hidden /> Add</>}
                </span>
              </button>
              <EditPicture src={sources[i]} index={i} tile={theme.scenes[i].label} options={options} change={change} />
            </li>
          );
        })}
      </ul>
      <div className={`${buyBar} md:sticky md:bottom-0 md:z-20 md:-mx-6 md:mt-8 md:bg-cream md:px-6 md:py-4`}>
        <div className="mb-1 flex items-center justify-between md:mb-2">
          <FrameChoice colours={["black", "white"]} value={frame} onChange={(frame) => change({ frame })} />
          <span className="text-sm font-bold">{count} selected</span>
        </div>
        <PreviewNotice guess={location} available={available} />
        {!available ? <Link className="photo-button" href="/portrait/royal-court">Try a framed print</Link> : (
        <button type="button" disabled={!count || adding} onClick={add} className="photo-button disabled:opacity-40">
          {adding ? "Saving…" : count ? `Save ${tiles} to cart` : "Add a tile"}
        </button>
        )}
      </div>
    </div>
  );
}
