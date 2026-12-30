import { Ban, Palette } from "lucide-react";
import type { FocusEventHandler } from "react";

const dot = "size-9 flex-none rounded-full shadow-[inset_0_0_0_1px_#14141430] outline-offset-2 aria-pressed:outline-[2.5px] aria-pressed:outline-ink";

/** A line of colours. `none`: what it is called to have none. `free`: any other colour can be chosen too. */
export function Swatches({ label, colours, value, none, free, onPick }: {
  label: string; colours: readonly string[]; value?: string; none?: string;
  free?: { onFocus: FocusEventHandler; onBlur: FocusEventHandler }; onPick: (colour?: string) => void;
}) {
  const other = value && !colours.includes(value) ? value : undefined;
  return (
    <div role="group" aria-label={label} className="swipe flex items-center gap-2.5 px-4 py-1.5 md:flex-wrap md:px-1">
      {none && <button type="button" aria-label={none} title={none} aria-pressed={!value} onClick={() => onPick(undefined)} className={`${dot} grid place-items-center bg-white`}><Ban size={18} aria-hidden /></button>}
      {colours.map((colour) => (
        <button key={colour} type="button" aria-label={NAMES[colour] ?? "From your picture"} title={NAMES[colour] ?? "From your picture"} aria-pressed={colour === value} onClick={() => onPick(colour)} className={dot} style={{ background: colour }} />
      ))}
      {free && (
        <label className={`${dot} relative grid cursor-pointer place-items-center bg-[conic-gradient(#e5262e,#ffd60a,#2f7d4f,#2563eb,#7a5bb5,#e5262e)] has-focus-visible:outline-3 has-focus-visible:outline-toy-blue`}
          style={other ? { background: other } : undefined}>
          <span className="grid size-6 place-items-center rounded-full bg-white"><Palette size={14} aria-hidden /></span>
          <input type="color" aria-label="Any colour" value={value && value.startsWith("#") ? value : "#e5262e"} className="absolute inset-0 size-full cursor-pointer opacity-0" {...free} onChange={(event) => onPick(event.target.value)} />
        </label>
      )}
    </div>
  );
}

/** For words, stickers and backgrounds. */
const NAMES: Readonly<Record<string, string>> = {
  "#ffffff": "White", "#2b2723": "Black", "#e5262e": "Red", "#ee6a26": "Orange", "#ffd60a": "Yellow", "#ffe98a": "Pale yellow", "#2f7d4f": "Green", "#c6ebd4": "Mint",
  "#2563eb": "Blue", "#bfe3ff": "Sky blue", "#7a5bb5": "Purple", "#dcd0f7": "Lavender", "#c2486a": "Berry", "#f1c4cd": "Pink", "#8a4b22": "Brown", "#f3ecd9": "Cream",
};
export const COLOURS: readonly string[] = Object.keys(NAMES);
