import { type CSSProperties } from "react";
import { adjustments, EFFECTS, photoFilter, type Tone } from "@/lib/portraitEffects";
import type { useCrop } from "./useCrop";

type Editor = Pick<ReturnType<typeof useCrop>, "crop" | "change" | "slider">;

function Level({ name, label, editor }: { name: Exclude<keyof Tone, "effect">; label: string; editor: Editor }) {
  const strength = name === "strength";
  const min = strength ? 0 : -100;
  const value = editor.crop[name] ?? (strength ? 100 : 0);
  const text = strength ? `${value}%` : value > 0 ? `+${value}` : String(value);
  return (
    <label className="flex items-center gap-2 text-[13px] font-bold">
      <span className="w-[76px]">{label}</span>
      <input type="range" min={min} max={100} value={value} aria-label={label} aria-valuetext={text}
        className="crop-zoom h-11 min-w-0 flex-1 cursor-pointer"
        style={{ "--fill": `${100 * (value - min) / (100 - min)}%` } as CSSProperties}
        {...editor.slider} onChange={(event) => editor.change({ [name]: event.target.valueAsNumber })} />
      <span className="w-11 text-right tabular-nums" aria-hidden>{text}</span>
    </label>
  );
}

export function Adjustments({ editor }: { editor: Editor }) {
  return (Object.keys(adjustments) as (keyof typeof adjustments)[]).map((name) =>
    <Level key={name} name={name} label={adjustments[name]} editor={editor} />);
}

export function Effects({ src, editor }: { src: string; editor: Editor }) {
  const { effect: selected } = editor.crop;
  return (
    <>
      <div role="group" aria-label="Photo effects" className="grid grid-cols-5 gap-2">
        {EFFECTS.map((effect) => (
          <button type="button" key={effect} aria-pressed={effect === selected}
            onClick={() => editor.change({ effect, strength: 100 })}
            className="group flex flex-col items-center gap-1.5 rounded-lg text-xs font-semibold aria-pressed:font-extrabold">
            {/* eslint-disable-next-line @next/next/no-img-element -- same local preview with different colour treatments */}
            <img src={src} alt="" draggable={false} style={{ filter: photoFilter({ effect }) }}
              className="aspect-square w-full max-w-[clamp(44px,7dvh,78px)] rounded-xl object-cover outline-offset-2 group-hover:outline group-aria-pressed:outline-2 group-aria-pressed:outline-ink" />
            {effect}
          </button>
        ))}
      </div>
      {selected && selected !== "Original"
        ? <Level name="strength" label="Strength" editor={editor} />
        : <p className="grid min-h-11 place-items-center text-center text-[13px] font-medium text-ink/75">Choose an effect to adjust its strength.</p>}
    </>
  );
}
