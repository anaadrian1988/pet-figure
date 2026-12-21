import { Image as Picture, Mail, Sticker } from "lucide-react";
import type { PackExamples } from "@/lib/packExamples";
import { FIGURE_FORMATS } from "@/lib/shop";
import type { AccessoryPack } from "@/lib/presets";
import CollectorCard, { PackArtwork } from "./CollectorCard";
import FigureProduct from "./FigureProduct";
import { useSwipe } from "./packShared";

const examples = {
  Digital: { Icon: Picture, description: "digital download" },
  Sticker: { Icon: Sticker, description: "sticker on a notebook" },
  Card: { Icon: Mail, description: "greeting card" },
};

type Props = {
  pack: AccessoryPack;
  example: PackExamples[string];
  index: number;
  onChange: (index: number) => void;
};

export default function PackShowcase({ pack, example, index, onChange }: Props) {
  const swipe = useSwipe((step) => onChange((index + step + FIGURE_FORMATS.length) % FIGURE_FORMATS.length));
  const format = FIGURE_FORMATS[index];

  return (
    <div className="showcase">
      <div
        className="pack-stage"
        role="img"
        aria-label={`Example of the ${pack.label} pack as a ${examples[format].description}`}
        {...swipe}
      >
        {format === "Digital" ? (
          <PackArtwork pack={pack} example={example} />
        ) : (
          <FigureProduct format={format}>
            <CollectorCard pack={pack} src={example?.box} />
          </FigureProduct>
        )}
      </div>
      <div className="format-options" role="group" aria-label="View an example">
        {FIGURE_FORMATS.map((label, i) => {
          const { Icon } = examples[label];
          return (
            <button type="button" key={label} aria-pressed={i === index} onClick={() => onChange(i)}>
              <Icon size={16} aria-hidden />{label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
