"use client";

import { useState } from "react";
import DifferentPackLink from "@/components/DifferentPackLink";
import { getPreset } from "@/lib/presets";
import type { figureProducts } from "@/lib/pricing";
import { boxes } from "./CollectorCard";
import FigureExperience, { type FigureResult } from "./FigureExperience";
import "./PackPage.css";

type Props = { packId: string; initial: FigureResult; products: typeof figureProducts };

/** Reopen the same product chooser without the upload step or a second reveal. */
export default function SavedFigureExperience({ packId, initial, products }: Props) {
  const [result, setResult] = useState(initial);
  const pack = getPreset(packId)!;
  return (
    <div className={`figure-page collector-${boxes[packId][1]} mx-auto max-w-[1032px] space-y-8 px-4 pb-8`}>
      <FigureExperience
        pack={pack}
        products={products}
        phase="ready"
        result={result}
        onUpdate={setResult}
      />
      <DifferentPackLink packId={packId} />
    </div>
  );
}
