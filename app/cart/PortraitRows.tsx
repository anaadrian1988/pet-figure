import { SavedProduct } from "@/components/portrait/ProductView";
import Link from "next/link";
import QuantityControl from "@/components/QuantityControl";
import { editHref, setPortraitQuantity, type PortraitItem } from "@/lib/portraitCart";

/** The portraits in the cart: each pack or picture is one line, with its choices written out. */
export default function PortraitRows({ items, price }: { items: readonly PortraitItem[]; price: string }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-3 border-[#14141414] py-2.5 not-first:border-t">
          <div className="size-[72px] flex-none"><SavedProduct item={item} /></div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-base/[1.3] font-extrabold">{item.name}</p>
              <p className="text-base/[1.3] font-extrabold">{price}</p>
            </div>
            <div className="mt-1 flex items-end justify-between gap-3">
              <div className="text-[13px]/[1.4] text-[#54504a]">
                <p>{item.detail.replace(/ × | cm/g, (part) => part.replaceAll(" ", "\u00a0"))}</p>
                {item.preview && <Link href={editHref(item)} aria-label={`Edit ${item.name}`} className="-mb-2.5 inline-flex min-h-11 items-center pr-4 text-sm font-bold text-ink underline underline-offset-4">Edit</Link>}
              </div>
              <QuantityControl label={`${item.name}, ${item.detail}`} value={item.quantity} removable className="h-[42px]"
                onChange={(quantity) => setPortraitQuantity(item.key, quantity)} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
