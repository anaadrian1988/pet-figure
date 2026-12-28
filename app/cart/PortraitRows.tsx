import QuantityControl from "@/components/QuantityControl";
import { setPortraitQuantity, type PortraitItem } from "@/lib/portraitCart";

/** The portraits in the cart: each pack or picture is one line, with its choices written out. */
export default function PortraitRows({ items, price }: { items: readonly PortraitItem[]; price: string }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-3 border-[#14141414] py-2.5 not-first:border-t">
          <span className={`grid size-[72px] flex-none gap-0.5 overflow-hidden rounded-[10px] ${item.pictures.length > 1 ? "grid-cols-2" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small copies kept in this browser */}
            {item.pictures.map((src, i) => <img key={i} src={src} alt="" className="size-full object-cover" />)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-base/[1.3] font-extrabold">{item.name}</p>
              <p className="text-base/[1.3] font-extrabold">{price}</p>
            </div>
            <div className="mt-1 flex items-end justify-between gap-3">
              <p className="text-[13px]/[1.4] text-[#54504a]">{item.detail.replace(/ × | cm/g, (part) => part.replaceAll(" ", "\u00a0"))}</p>
              <QuantityControl label={`${item.name}, ${item.detail}`} value={item.quantity} removable className="h-[42px]"
                onChange={(quantity) => setPortraitQuantity(item.key, quantity)} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
