/* eslint-disable @next/next/no-img-element -- small pictures from the visitor's own photo */
import { Check, LayoutGrid, LoaderCircle, Plus } from "lucide-react";
import { PhotoInput, PhotoPromise } from "@/components/AddPhoto";
import AllPortraits from "@/components/portrait/AllPortraits";
import type { Face } from "@/lib/findFaces";
import { MAX_NAME, PENCIL, type GiftKind } from "@/lib/gifts";
import { getPortrait, scenesOf } from "@/lib/portraits";
import { Pill, pill, Row } from "./rows";

export const styleName = (style: string) => getPortrait(style)?.name ?? "Pencil";

function StylePicture({ style }: { style: string }) {
  const theme = getPortrait(style);
  const example = theme ? theme.examples?.[0].pictures[0] : "/gifts/example.webp";
  const look = "size-[clamp(27px,4.2svh,36px)] flex-none rounded-[9px]";
  if (example) return <img src={example} alt="" loading="lazy" className={`${look} object-cover object-top`} />;
  const { tint, emoji } = scenesOf(theme!)[0];
  return <span className={`${look} grid place-items-center text-[17px]`} style={{ background: tint }} aria-hidden>{emoji}</span>;
}

type Names = Readonly<Record<string, string>>;

/** Step 2: who goes on it, in which style and where, with a name. `made`: the picture is on the gift, so the rest can be chosen too. */
export default function PictureChoices({ kind, faces, chosen, each, style, own, looking, place, names, pieces, made, onToggle, onFile, onEach, onStyle, onPlace, onName }: {
  kind: GiftKind; faces: readonly Face[]; chosen: readonly string[]; each: boolean; style: string; place: string; names: Names;
  /** The style the picture had from the start. `looking`: the faces in its photo are on their way. */
  own?: string; looking: boolean;
  /** One for each gift. */
  pieces: readonly string[]; made: boolean;
  onToggle: (id: string) => void; onFile: (file?: File) => void; onEach: (each: boolean) => void; onStyle: (style: string) => void; onPlace: (place: string) => void; onName: (id: string, name: string) => void;
}) {
  const second = style !== PENCIL ? style : own && own !== PENCIL ? own : "royal-court";
  const several = chosen.length > 1;
  return (
    <>
      <Row label="Who" swipe>
        <div className="flex gap-2 py-0.5 pl-0.5">
          {looking && (
            <span role="status" aria-label="Looking for faces" className="grid size-[clamp(42px,6.3svh,54px)] flex-none place-items-center rounded-full bg-[#ece4d3] md:size-[52px]">
              <LoaderCircle size={19} className="animate-spin text-ink/60" aria-hidden />
            </span>
          )}
          {faces.map(({ id, thumb }, i) => {
            const on = chosen.includes(id);
            return (
              <button key={id} type="button" aria-pressed={on} aria-label={`Face ${i + 1}`} onClick={() => onToggle(id)}
                className="group relative size-[clamp(42px,6.3svh,54px)] flex-none rounded-full outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-toy-yellow md:size-[52px]">
                <img src={thumb} alt="" className="size-full rounded-full opacity-45 group-hover:opacity-80 group-aria-pressed:opacity-100" />
                {on && <span className="absolute -top-1 -right-1 grid size-[19px] place-items-center rounded-full bg-toy-yellow"><Check size={12} strokeWidth={3} aria-hidden /></span>}
              </button>
            );
          })}
          <label className="relative grid size-[clamp(42px,6.3svh,54px)] flex-none cursor-pointer place-items-center rounded-full border-[1.5px] border-dashed border-ink/30 hover:border-ink/60 has-focus-visible:outline-3 has-focus-visible:outline-toy-blue md:size-[52px]">
            <Plus size={19} aria-hidden /><span className="sr-only">Add another photo</span>
            <PhotoInput onFile={onFile} />
          </label>
        </div>
      </Row>
      {several && (
        <Row label={kind.many.split(" ").at(-1)!.replace(/^./, (letter) => letter.toUpperCase())}>
          <Pill chosen={!each} onChoose={() => onEach(false)}>All on one</Pill>
          <Pill chosen={each} onChoose={() => onEach(true)}>One each</Pill>
        </Row>
      )}
      {(faces.length > 0 || looking) && (
        <Row label="Style" swipe>
          {[PENCIL, second].map((option) => (
            <button key={option} type="button" aria-pressed={option === style} onClick={() => onStyle(option)}
              className={`${pill} flex h-(--row) flex-[1_0_auto] items-center justify-center gap-1.5 pr-3 pl-1.5 text-[13px]`}>
              <StylePicture style={option} />{styleName(option)}
            </button>
          ))}
          <AllPortraits onPick={onStyle} current={style === PENCIL ? undefined : style}
            label={<><LayoutGrid size={17} aria-hidden />View all</>} className={`${pill} flex h-(--row) flex-[1_0_auto] items-center justify-center gap-1.5 px-2.5 text-[13px]`} />
        </Row>
      )}
      {!made ? <div className="flex h-(--row) items-center justify-center text-center text-[12.5px] text-[#494640]"><PhotoPromise /></div> : <>
        {kind.places && (
          <Row label="Place">{kind.places.map((option) => <Pill key={option} chosen={option === place} onChoose={() => onPlace(option)}>{option}</Pill>)}</Row>
        )}
        <Row label="Name" swipe={pieces.length > 2}>
          {pieces.map((id, i) => (
            // Enter only puts the keyboard away.
            <form key={id} className="min-w-[112px] flex-1" onSubmit={(event) => {
              event.preventDefault();
              (document.activeElement as HTMLElement | null)?.blur();
            }}>
              <input value={names[id] ?? ""} maxLength={MAX_NAME} onChange={(event) => onName(id, event.target.value)} autoComplete="off" enterKeyHint="done"
                placeholder={pieces.length > 1 ? `Name ${i + 1}` : "Add a name"} aria-label={pieces.length > 1 ? `Name ${i + 1}` : "Name"}
                className="h-(--row) w-full rounded-[15px] bg-white px-3.5 text-base font-semibold shadow-[inset_0_0_0_1px_#14141417] placeholder:font-medium placeholder:text-ink/45 focus:outline-2 focus:-outline-offset-2 focus:outline-ink" />
            </form>
          ))}
        </Row>
      </>}
    </>
  );
}
