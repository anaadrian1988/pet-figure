import { getModel, GIFT_COLOURS, type GiftColour, type GiftKind, type GiftLook } from "@/lib/gifts";
import GiftIcon from "@/components/portrait/GiftIcon";
import GiftPhoto, { giftRatio } from "./GiftPhoto";
import { Pill, pill, Row } from "./rows";

/** Brings the chosen gift into sight when the row appears, without moving the page itself. A later choice moves nothing. */
const showChosen = (row: HTMLElement | null) => {
  const button = row?.querySelector<HTMLElement>("[aria-pressed=true]");
  if (row && button) row.scrollLeft = button.offsetLeft - row.offsetLeft - (row.clientWidth - button.offsetWidth) / 2;
};

/** Step 1: which gift, which model of it, its colour and its size. Only what this gift has. */
export default function ProductChoices({ kinds, kind, look, onKind, onLook }: {
  kinds: readonly GiftKind[]; kind: GiftKind; look: GiftLook; onKind: (kind: string) => void; onLook: (change: Partial<GiftLook>) => void;
}) {
  const { colours, sizes } = getModel(kind, look.model);
  return (
    <>
      <div role="group" aria-label="Gift" key={kinds.length} ref={showChosen} className="flex gap-1.5 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] md:grid md:grid-cols-4 md:overflow-visible md:px-0">
        {kinds.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={id === kind.id} onClick={() => onKind(id)}
            className={`${pill} flex h-[clamp(54px,8.2svh,70px)] w-[clamp(56px,17vw,72px)] flex-none flex-col items-center justify-center gap-1 text-[12px]/[1.2] max-[350px]:text-[11px]/[1.2] md:h-[70px] md:w-auto md:text-[12.5px]/[1.2]`}>
            <GiftIcon gift={id as Parameters<typeof GiftIcon>[0]["gift"]} size={25} />{name}
          </button>
        ))}
      </div>
      {kind.models.length > 1 && (
        <Row label="Type" swipe wrap={kind.models.length > 4}>
          {kind.models.map(({ id, name, photo, tile = photo, colours }) => (
            <button key={id} type="button" aria-pressed={id === look.model} onClick={() => onLook({ model: id })}
              className={`${pill} flex h-[clamp(56px,8.6svh,74px)] flex-[1_0_auto] flex-col items-center justify-between px-2.5 pt-1.5 pb-[7px] text-[12px]/[1.2] md:h-[70px] md:text-[12.5px]/[1.2]`}>
              <span className="flex min-h-0 flex-1 items-center">
                <span className="block" style={{ width: `calc(clamp(27px, 4.5svh, 42px) * ${Math.min(giftRatio(tile), 1.5)})` }}>
                  <GiftPhoto photo={tile} colour={colours?.find((colour) => colour === look.colour) ?? colours?.[0]} />
                </span>
              </span>
              {name}
            </button>
          ))}
        </Row>
      )}
      {colours && (
        <Row label="Colour" swipe>
          {colours.map((colour: GiftColour) => (
            <button key={colour} type="button" aria-label={colour} title={colour} aria-pressed={colour === look.colour} onClick={() => onLook({ colour })}
              className="group grid h-(--row) w-11 flex-none place-items-center -mx-[3px] md:w-auto md:max-w-[44px] md:flex-1">
              <span className="size-[31px] rounded-full md:size-[clamp(25px,2.3vw,30px)] shadow-[inset_0_0_0_1px_#14141433] outline-offset-3 md:max-lg:outline-offset-1 group-hover:outline-2 group-hover:outline-ink/25 group-aria-pressed:outline-2 group-aria-pressed:outline-toy-red"
                style={{ background: GIFT_COLOURS[colour].hex }} />
            </button>
          ))}
        </Row>
      )}
      {sizes && sizes.length > 1 && (
        <Row label={sizes[0].endsWith("cm") ? "Size, cm" : "Size"}>{sizes.map((size) => <Pill key={size} chosen={size === look.size} onChoose={() => onLook({ size })}>{size.replace(" cm", "")}</Pill>)}</Row>
      )}
    </>
  );
}
