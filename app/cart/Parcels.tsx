import { Package } from "lucide-react";

const plural: Record<string, string> = {
  Sticker: "stickers", "Greeting card": "greeting cards", Card: "cards",
  "Framed print": "framed prints", "Wall tile": "wall tiles", Pillow: "pillows", Mug: "mugs", "T-shirt": "T-shirts", Hoodie: "hoodies",
};

/** Which products arrive together, and when. Only an order with several parcels needs the explanation. */
export default function Parcels({ parcels }: { parcels: { names: string[]; dates: string }[] }) {
  return (
    <div className="rounded-[13px] bg-cream px-3 py-2.5 text-[13px]">
      {parcels.length > 1 && <p className="mb-1.5 text-[#54504a]">{parcels.length} parcels, each sent as soon as it’s ready</p>}
      <ul className="grid gap-1.5">
        {parcels.map(({ names, dates }) => {
          const label = names.map((name) => plural[name] ?? name).join(" and ");
          return (
            <li key={label} className="flex items-center gap-2">
              <Package size={17} className="flex-none" aria-hidden />
              <strong>{parcels.length > 1 ? label[0].toUpperCase() + label.slice(1) : "Delivery"}</strong>
              <span className="ml-auto text-right text-[#54504a]">{dates}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
