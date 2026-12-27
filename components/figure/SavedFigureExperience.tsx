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
    // The space above follows the screen height, not the text, so nothing moves when another product is chosen.
    <div className={`figure-page collector-${boxes[packId][1]} mx-auto flex max-w-[1032px] flex-1 flex-col px-4 max-md:-mt-2 md:pt-[max(0px,calc((100svh-690px)*.4))]`}>
      <FigureExperience
        pack={pack}
        products={products}
        phase="ready"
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
