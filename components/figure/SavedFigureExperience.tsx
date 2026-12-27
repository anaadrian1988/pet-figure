"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PackExamples } from "@/lib/packExamples";
import { getPreset } from "@/lib/presets";
import type { figureProducts } from "@/lib/pricing";
import { boxes } from "./CollectorCard";
import FigureExperience, { type FigureResult } from "./FigureExperience";
import PackPicker from "./PackPicker";
import "./PackPage.css";

type Props = { packId: string; initial: FigureResult; products: typeof figureProducts; examples: PackExamples };

/** Reopen the same product chooser without the upload step or a second reveal. */
export default function SavedFigureExperience({ packId, initial, products, examples }: Props) {
  const router = useRouter();
  const [result, setResult] = useState(initial);
  const pack = getPreset(packId)!;
  return (
    // On web the title, picture and columns match My designs (designs.css), so the picture stays in place after Continue.
    <div className={`figure-page collector-${boxes[packId][1]} mx-auto flex max-w-[1032px] flex-1 flex-col max-md:-mt-2 max-md:px-4 md:w-[calc(100%-48px)] md:pt-[30px] md:[--gap:24px] md:[--picture-height:clamp(374px,37vw,463px)] md:[--picture:calc(50%-12px)] lg:[--gap:40px] lg:[--picture:52%]`}>
      <FigureExperience
        pack={pack}
        products={products}
        phase="ready"
        titleAbove
        result={result}
        onUpdate={(update) => {
          setResult(update);
          // Forget the browser's copy of this page, so reopening it shows the new name.
          router.refresh();
        }}
      />
      <PackPicker current={packId} examples={examples} />
    </div>
  );
}
