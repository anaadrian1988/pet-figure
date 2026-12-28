import { ImagePlus } from "lucide-react";
import { buyBar } from "@/components/buyBar";
import type { PortraitTheme } from "@/lib/portraits";
import { Room, SixWall } from "./Wall";

type Props = { gift?: string; theme: PortraitTheme; pictures: readonly string[]; total: number; onChoose: () => void; onChangePhoto: () => void };

/** The moment: the empty frames fill up one by one, then everything hangs in the room, with one button. Nothing moves. */
export default function WallReady({ gift, theme, pictures, total, onChoose, onChangePhoto }: Props) {
  const ready = pictures.length === total;
  const pack = theme.kind === "pack";
  const places = Array.from({ length: total }, (_, i) => (pictures[i] ? { src: pictures[i] } : null));
  const label = ready ? `Your ${theme.name} on the wall` : "Empty frames on the wall";
  const wall = "wall-moment rounded-[18px] max-md:-mx-4 max-md:w-[calc(100%+32px)] md:rounded-[24px]";

  return (
    <div className="mx-auto max-w-[1032px] px-4 pb-[110px] text-center md:pb-10">
      <h1 aria-live="polite" className="mt-1 mb-3 font-display text-[clamp(19px,5.7vw,24px)]/[1.2] md:mt-5 md:mb-5 md:text-[34px]/[1.2]">
        {ready ? <>Your {pack ? "wall" : "portrait"} is <span className="text-toy-red">ready</span></> : <>Hanging <span className="text-toy-red">{pack ? "your pictures" : "your portrait"}</span></>}
      </h1>
      <div className="mx-auto max-md:max-w-[max(180px,calc((100svh-266px)*1080/1446-32px))] md:max-w-[min(860px,calc((100svh-290px)*4/3))]">
        {total === 6
          ? <SixWall pictures={places} label={label} className={wall} />
          : <Room pictures={places} label={label} frame="black" width={pack ? 20 : 40} height={pack ? 20 : 53} eager sizes="(max-width: 767px) 135vw, 1160px"
              className={`${wall} aspect-[1080/1446] md:aspect-4/3 [--x:.13] [--y:.12] [--zoom:1.35] [--hang:34%] md:[--x:.085] md:[--y:.32] md:[--zoom:1.2] md:[--hang:37%] ${pack ? "[--larger:1.3]" : "[--larger:1.6] md:[--larger:1.4]"}`} />}
      </div>
      {/* The progress line and the button take the same space, so nothing jumps when the last picture hangs. */}
      <div className={`${buyBar} mx-auto md:mt-5 md:max-w-[420px]`}>
        {ready
          ? <button type="button" className="photo-button" onClick={onChoose}>{pack ? "Choose my tiles" : gift ? `Preview ${gift}` : "Choose size and frame"}</button>
          : (
            <div role="status" className="grid min-h-[54px] content-center gap-2.5 md:min-h-[58px]">
              <span className="block h-1.5 overflow-hidden rounded-full bg-[#14141414]">
                <span className="block h-full rounded-full bg-toy-red transition-[width] duration-500" style={{ width: `${(pictures.length / total) * 100}%` }} />
              </span>
              <span className="text-[14px] font-bold">{pack ? `${pictures.length} of ${total} ready` : "Almost there"}</span>
            </div>
          )}
      </div>
      <button type="button" onClick={onChangePhoto}
        className={`mt-1 inline-flex min-h-11 items-center gap-2 text-[14px] font-bold text-ink/75 hover:text-ink ${ready ? "" : "invisible"}`}>
        <ImagePlus size={16} aria-hidden /> Change photo
      </button>
    </div>
  );
}
