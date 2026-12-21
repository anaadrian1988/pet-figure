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
    <fieldset className="product-picker">
      <legend>Choose a product</legend>
      <div className="product-strip">
        {FIGURE_FORMATS.map((format) => (
          <button
            key={format}
            type="button"
            aria-pressed={selected === format}
            aria-label={`${products[format].name}, ${products[format].price}`}
            onClick={() => onChoose(format)}
          >
            <div className="product-square" aria-hidden>
              <FigureProduct format={format}>
                {/* eslint-disable-next-line @next/next/no-img-element -- same watermarked file as the main preview */}
                <img src={src} alt="" draggable={false} />
              </FigureProduct>
            </div>
            {format}
            {selected === format && <Check size={17} strokeWidth={3} className="product-check" aria-hidden />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
