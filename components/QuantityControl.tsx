import { Minus, Plus, Trash2 } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/money";

type Props = {
  /** What is counted, for screen readers. */
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** In the cart, going below 1 removes the item. */
  removable?: boolean;
  /** Without the box around it. */
  plain?: boolean;
  className?: string;
};

const button = "grid h-full w-[38px] place-items-center rounded-[inherit] hover:bg-[#fff5dc] disabled:pointer-events-none disabled:opacity-30";

export default function QuantityControl({ label, value, onChange, removable = false, plain = false, className = "" }: Props) {
  const removes = removable && value === 1;
  return (
    <div role="group" aria-label={`Quantity, ${label}`}
      className={`flex flex-none touch-manipulation items-center rounded-[14px] select-none ${plain ? "" : "bg-white shadow-[inset_0_0_0_1.5px_#14141426]"} ${className}`}>
      <button type="button" className={button} disabled={value <= 1 && !removable} onClick={() => onChange(value - 1)}
        aria-label={removes ? `Remove ${label}` : "One less"}>
        {removes ? <Trash2 size={16} aria-hidden /> : <Minus size={17} strokeWidth={2.6} aria-hidden />}
      </button>
      <span className="min-w-[22px] text-center text-[16px] font-extrabold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={button} disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)} aria-label="One more">
        <Plus size={17} strokeWidth={2.6} aria-hidden />
      </button>
    </div>
  );
}
