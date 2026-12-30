import { useState } from "react";
import type { CatalogueId } from "@/lib/catalogue";
import { zoneOf, type Country } from "@/lib/countries";
import { deliveryFor } from "@/lib/delivery";
import { currencyOf, deliveryDates } from "@/lib/money";
import { PRODUCTS, TILE_SIZE, type PortraitOptions } from "@/lib/portraitOptions";
import { deliveryText, freeDeliveryFrom, untilFreeDelivery } from "@/lib/prices";
import Link from "next/link";
import CountryButton from "@/components/CountryButton";
import PriceButton from "@/components/PriceButton";
import { backToCart } from "@/lib/cartWindow";
import { ArrowLeft } from "lucide-react";
import type { FrameColour } from "./Wall";

export const FRAMES: Record<FrameColour, { name: string; colour: string }> = {
  black: { name: "Black", colour: "#171412" },
  white: { name: "White", colour: "#fdfbf6" },
  oak: { name: "Oak", colour: "#bd9362" },
};

/** Back to the wall, the same way as the phone's own back gesture. In the top bar it is only the arrow (`icon`). */
export function BackToWall({ editing, icon }: { editing: boolean; icon?: boolean }) {
  const place = icon ? "grid size-11 place-items-center" : "inline-flex min-h-11 items-center gap-1.5 text-[14px]";
  const arrow = <ArrowLeft size={icon ? 23 : 15} aria-hidden />;
  if (editing) return (
    <Link href="/cart" replace onNavigate={(event) => { if (backToCart()) event.preventDefault(); }}
      className={`${place} font-bold`}>
      {arrow} <span className={icon ? "sr-only" : ""}>{icon ? "Back to cart" : "Cart"}</span>
    </Link>
  );
  return (
    <button type="button" onClick={() => window.history.back()} className={`${place} ${icon ? "" : "text-ink/70 hover:text-ink"}`}>
      {arrow} <span className={icon ? "sr-only" : ""}>Back</span>
    </button>
  );
}

export function FrameChoice({ colours, value, onChange, className = "" }: {
  colours: readonly FrameColour[]; value: FrameColour; onChange: (value: FrameColour) => void; className?: string;
}) {
  return (
    // Not a fieldset: Safari puts a legend above the colours instead of beside them.
    <div role="group" aria-label="Frame" className={`flex items-center gap-1 ${className}`}>
      <p className="mr-2 text-[14px] font-bold">Frame <span className="font-medium text-[#54504a]">{FRAMES[value].name}</span></p>
      {colours.map((colour) => (
        <button key={colour} type="button" aria-label={FRAMES[colour].name} aria-pressed={colour === value} onClick={() => onChange(colour)}
          className="group grid size-11 place-items-center">
          <span className="size-[30px] rounded-full shadow-[inset_0_0_0_1px_#14141433] outline-offset-3 group-hover:outline-2 group-hover:outline-[#14141440] group-aria-pressed:outline-2 group-aria-pressed:outline-ink" style={{ background: FRAMES[colour].colour }} />
        </button>
      ))}
    </div>
  );
}

export type ChoiceProps = {
  guess: Promise<string | null>;
  editing: boolean;
  adding: boolean;
  error: string;
  save: (selection?: PortraitOptions, onSaved?: () => void) => void;
  options: PortraitOptions;
  change: (patch: Partial<PortraitOptions>) => void;
};

/** `country` is the one chosen, or the `guess`. `total` is what the gift costs. */
type DeliveryProps = { guess: string | null; country: Country | null; total: number; available: boolean; className?: string };

/** What delivery costs, where the gift goes and when it arrives. */
export function DeliveryLine({ item, ...delivery }: DeliveryProps & { item: CatalogueId }) {
  return <DeliveryTo {...delivery} download={item === "portrait-digital"}
    days={delivery.country ? deliveryFor(item, zoneOf(delivery.country))?.days : undefined} />;
}

/** The same line for any gift. `days` is how long it takes. */
export function DeliveryTo({ guess, country, total, available, days, download, className = "" }: DeliveryProps & {
  days?: [number, number]; download?: boolean;
}) {
  const [today] = useState(() => new Date());
  const currency = currencyOf(country);
  return (
    // Two lines: narrow enough that the amount for free delivery always goes below, with the dates when they don't fit above.
    // It keeps that height when there is only one.
    <div role="status" className={`mx-auto mb-2 flex min-h-[46px] max-w-[350px] flex-wrap content-center items-center justify-center gap-x-2 text-center text-[13px]/[18px] font-semibold text-ink/75 ${className}`}>
      {download ? "Digital download" : (
        <>
          <span>{available ? deliveryText(total, currency) : "No delivery"} to</span>
          <CountryButton guess={guess} />
          {days && <span className="whitespace-nowrap">{deliveryDates(today, days, true)}</span>}
          {available && <span className="font-medium">{untilFreeDelivery(total, currency) ? "Free delivery" : "On every order"} from {freeDeliveryFrom(currency)}</span>}
        </>
      )}
    </div>
  );
}

/** Build the cart label from the selection being saved, including pending editor changes. */
export function giftDetail(options: PortraitOptions, tileCount?: number) {
  const { product, frame, printSize, colour, clothesSize } = options;
  if (tileCount !== undefined) return `${tileCount} ${tileCount === 1 ? "tile" : "tiles"}, ${TILE_SIZE} cm, ${frame} frame`;
  const name = PRODUCTS.find(({ id }) => id === product)!.name;
  if (product === "print" || product === "tile") {
    const border = options.edits[0]?.crop.border;
    return `${name}, ${product === "tile" ? TILE_SIZE : printSize} cm, ${frame} frame` +
      (border && border !== "None" ? `, ${border.toLowerCase()} white border` : "");
  }
  if (product === "tshirt" || product === "hoodie") return `${name}, ${colour.toLowerCase()}, size ${clothesSize}`;
  return name;
}

export type SaveProps = Pick<ChoiceProps, "editing" | "adding" | "error"> & {
  available: boolean; loading?: boolean; count?: number; price: string; onSave: () => void;
};

export function SaveGift({ available, loading, count, price, onSave, editing, adding, error }: SaveProps) {
  const enabled = available && count !== 0;
  const label = count === undefined ? "Save to cart" : `Save ${count} ${count === 1 ? "tile" : "tiles"} to cart`;
  return (
    <div>
      {error && <p role="alert" className="mb-1 text-center text-sm font-bold">{error}</p>}
      <PriceButton disabled={!enabled || adding || loading} onClick={onSave} price={enabled ? price : undefined}>
        {!available ? "Gift unavailable" : !enabled ? "Add a tile" : adding ? "Saving…" : editing ? "Save changes" : label}
      </PriceButton>
    </div>
  );
}
