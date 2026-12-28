import { useState } from "react";
import type { CatalogueId } from "@/lib/catalogue";
import { zoneOf, type Country } from "@/lib/countries";
import { deliveryFor } from "@/lib/delivery";
import { deliveryDates, GIFT_PRICE_PLACEHOLDER } from "@/lib/money";
import { PRODUCTS, TILE_SIZE, type PortraitOptions } from "@/lib/portraitOptions";
import Link from "next/link";
import CountryButton from "@/components/CountryButton";
import { backToCart } from "@/lib/cartWindow";
import { ArrowLeft } from "lucide-react";
import type { FrameColour } from "./Wall";

export const FRAMES: Record<FrameColour, { name: string; colour: string }> = {
  black: { name: "Black", colour: "#171412" },
  white: { name: "White", colour: "#fdfbf6" },
  oak: { name: "Oak", colour: "#bd9362" },
};

/** Back to the wall, the same way as the phone's own back gesture. */
export function BackToWall({ editing }: { editing: boolean }) {
  if (editing) return (
    <Link href="/cart" replace onNavigate={(event) => { if (backToCart()) event.preventDefault(); }}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold">
      <ArrowLeft size={15} aria-hidden /> Cart
    </Link>
  );
  return (
    <button type="button" onClick={() => window.history.back()} className="inline-flex min-h-11 items-center gap-1.5 text-[14px] text-ink/70 hover:text-ink">
      <ArrowLeft size={15} aria-hidden /> Back
    </button>
  );
}

/** One choice among several, all in view. */
export const option = "grid min-h-11 content-center justify-items-center rounded-[12px] bg-white px-1 py-1.5 font-bold shadow-[inset_0_0_0_1px_#1414141f] hover:bg-[#fff5dc] aria-pressed:shadow-[inset_0_0_0_2px_var(--color-ink)]";

/** A row of choices where one is always on. */
export function Options<T extends string>({ title, options, value, onChange, columns, inline }: {
  title: string; options: readonly { id: T; name: string }[]; value: T; onChange: (value: T) => void; columns: string; inline?: boolean;
}) {
  return (
    <div role="group" aria-label={title} className={`mt-2 md:mt-4 ${inline ? "flex items-center gap-4" : ""}`}>
      <p className={`text-[14px] font-bold ${inline ? "" : "mb-1.5"}`}>{title}</p>
      <div className={`grid flex-1 gap-2 ${columns}`}>
        {options.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}
            className={`${option} text-[13.5px]/[1.3] whitespace-nowrap`}>
            {name}
          </button>
        ))}
      </div>
    </div>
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

/** Where the gift goes and when it arrives. `country` is the one chosen, or the `guess`. */
export function DeliveryLine({ guess, country, item, available }: { guess: string | null; country: Country | null; item: CatalogueId; available: boolean }) {
  const [today] = useState(() => new Date());
  const delivery = country && deliveryFor(item, zoneOf(country));
  return (
    <div role="status" className="mb-2 flex min-h-7 flex-wrap items-center justify-center gap-x-2 text-center text-[13px] font-semibold text-ink/75">
      {item === "portrait-digital" ? "Digital download" : (
        <>
          <span>{available ? "Delivery to" : "No delivery to"}</span>
          <CountryButton guess={guess} />
          {delivery && <span className="whitespace-nowrap">{deliveryDates(today, delivery.days, true)}</span>}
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
  available: boolean; loading?: boolean; count?: number; onSave: () => void;
};

export function SaveGift({ available, loading, count, onSave, editing, adding, error }: SaveProps) {
  const enabled = available && count !== 0;
  const label = count === undefined ? "Save to cart" : `Save ${count} ${count === 1 ? "tile" : "tiles"} to cart`;
  return (
    <div>
      {error && <p role="alert" className="mb-1 text-center text-sm font-bold">{error}</p>}
      <div className="flex items-center gap-3">
        {enabled && (
          <span className="grid min-w-14 justify-items-start" aria-live="polite">
            <span className="text-xs font-semibold text-ink/70">Preview</span>
            <strong className="text-[22px] leading-tight tabular-nums">{GIFT_PRICE_PLACEHOLDER}</strong>
          </span>
        )}
        <button type="button" disabled={!enabled || adding || loading} onClick={onSave}
          className="photo-button min-w-0 flex-1 text-balance disabled:opacity-50 max-[379px]:text-[14px]">
          {!available ? "Gift unavailable" : !enabled ? "Add a tile" : adding ? "Saving…" : editing ? "Save changes" : label}
        </button>
      </div>
    </div>
  );
}
