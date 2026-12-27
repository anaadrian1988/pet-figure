import { Check } from "lucide-react";
import type { figureProducts } from "@/lib/pricing";
import { FIGURE_FORMATS, type FigureFormat } from "@/lib/shop";
import FigureProduct from "./FigureProduct";

type Props = {
  products: typeof figureProducts;
  selected: FigureFormat;
  src: string;
  onChoose: (format: FigureFormat) => void;
};

export default function ProductPicker({ products, selected, src, onChoose }: Props) {
  return (
    <fieldset className="mt-4">
      <legend className="mx-auto mb-2.5 font-display font-bold text-[14px]/[1.3] md:mx-0">Choose a product</legend>
      <div className="product-strip grid grid-cols-3 gap-[9px] select-none">
        {FIGURE_FORMATS.map((format) => (
          <button
            key={format}
            type="button"
            aria-pressed={selected === format}
            aria-label={`${products[format].name}, ${products[format].price}`}
            onClick={() => onChoose(format)}
            className="relative grid justify-items-center gap-[3px] rounded-[14px] border border-[#14141417] bg-[#fffc] pt-1.5 pb-2 text-[13px] font-[750] hover:bg-white aria-pressed:border-(--back) aria-pressed:bg-[color-mix(in_srgb,var(--tint)_48%,white)] aria-pressed:shadow-[inset_0_0_0_1px_var(--back)]"
          >
            <div className="product-square" aria-hidden>
              <FigureProduct format={format}>
                {/* eslint-disable-next-line @next/next/no-img-element -- same watermarked file as the main preview */}
                <img src={src} alt="" draggable={false} />
              </FigureProduct>
            </div>
            {format}
            {selected === format && <Check size={17} strokeWidth={3} className="absolute top-1 right-1 rounded-full bg-(--back) p-0.5 text-white" aria-hidden />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
