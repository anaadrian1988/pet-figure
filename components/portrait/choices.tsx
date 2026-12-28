import type { PortraitOptions } from "@/lib/portraitOptions";
import Link from "next/link";
import CountryButton from "@/components/CountryButton";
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
    <Link href="/cart" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold">
      <ArrowLeft size={15} aria-hidden /> Cart
    </Link>
  );
  return (
    <button type="button" onClick={() => window.history.back()} className="inline-flex min-h-11 items-center gap-1.5 text-[14px] text-ink/70 hover:text-ink">
      <ArrowLeft size={15} aria-hidden /> Back
    </button>
  );
}

/** A row of choices where one is always on. */
export function Options<T extends string>({ title, options, value, onChange, columns, inline }: {
  title: string; options: readonly { id: T; name: string }[]; value: T; onChange: (value: T) => void; columns: string; inline?: boolean;
}) {
  return (
    <div role="group" aria-label={title} className={`mt-2 md:mt-4 ${inline ? "flex items-center gap-4" : ""}`}>
      <p className={`text-[14px] font-bold ${inline ? "" : "mb-1.5"}`}>{title}</p>
      <div className={`grid flex-1 gap-2 ${columns}`}>
        {options.map((option) => (
          <button key={option.id} type="button" aria-pressed={option.id === value} onClick={() => onChange(option.id)}
            className="grid min-h-11 content-center justify-items-center rounded-[12px] bg-white px-1 py-1.5 text-[13.5px]/[1.3] font-bold whitespace-nowrap shadow-[inset_0_0_0_1px_#1414141f] hover:bg-[#fff5dc] aria-pressed:shadow-[inset_0_0_0_2px_var(--color-ink)]">
            {option.name}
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
  save: (detail: string) => void;
  options: PortraitOptions;
  change: (patch: Partial<PortraitOptions>) => void;
};

export function PreviewNotice({ guess, available, digital }: { guess: string | null; available: boolean; digital?: boolean }) {
  return (
    <div role="status" className="mb-2 flex min-h-7 flex-wrap items-center justify-center gap-x-2 text-center text-[13px] font-semibold text-ink/75">
      {digital ? "Preview only · Digital download" : (
        <>
          <span>{available ? "Preview only · Ship to" : "No delivery to"}</span>
          <CountryButton guess={guess} />
        </>
      )}
    </div>
  );
}
