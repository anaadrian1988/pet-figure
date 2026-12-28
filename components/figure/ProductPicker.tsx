import { formatPrice, type Currency } from "@/lib/money";
import type { figureProducts } from "@/lib/pricing";
import { FIGURE_FORMATS, type FigureFormat } from "@/lib/shop";

type Props = {
  products: typeof figureProducts;
  currency: Currency;
  selected: FigureFormat;
  onChoose: (format: FigureFormat) => void;
};

/** Name and price only: the big picture beside it shows the chosen product. */
export default function ProductPicker({ products, currency, selected, onChoose }: Props) {
  return (
    <fieldset className="mt-2 md:mt-4">
      <legend className="mb-2.5 font-display font-bold text-[14px]/[1.3] max-md:sr-only">Choose a product</legend>
      <div className="grid grid-cols-3 gap-2 select-none">
        {FIGURE_FORMATS.map((format) => (
          <button
            key={format}
            type="button"
            aria-pressed={selected === format}
            aria-label={`${products[format].name}, ${formatPrice(products[format].price[currency], currency)}`}
            onClick={() => onChoose(format)}
            className="grid h-[52px] content-center justify-items-center rounded-[14px] border border-[#14141417] bg-cream md:bg-[#fffc] text-[14px]/[1.25] font-[750] hover:bg-white aria-pressed:border-(--back) aria-pressed:bg-[color-mix(in_srgb,var(--tint)_48%,white)] aria-pressed:shadow-[inset_0_0_0_1px_var(--back)]"
          >
            {format}
            <span className="text-[12px] font-medium text-[#54504a]">{formatPrice(products[format].price[currency], currency)}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
