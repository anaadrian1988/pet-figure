import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { buyBar } from "@/components/buyBar";
import type { PortraitTheme } from "@/lib/portraits";
import { PortraitDialog } from "./PortraitDialog";
import { Room, SixWall } from "./Wall";

type Props = { photo: string | null; gift?: string; theme: PortraitTheme; pictures: readonly string[]; total: number; onChoose: () => void; onChangePhoto: () => void };

/** The moment: the empty frames fill up one by one, then everything hangs in the room, with one button. Nothing moves. */
export default function WallReady({ photo, gift, theme, pictures, total, onChoose, onChangePhoto }: Props) {
  const ready = pictures.length === total;
  const pack = theme.kind === "pack";
  const places = Array.from({ length: total }, (_, i) => (pictures[i] ? { src: pictures[i] } : null));
  const label = ready ? `Your ${theme.name} on the wall` : "Empty frames on the wall";
  const wall = "wall-moment rounded-[18px] max-md:-mx-4 max-md:w-[calc(100%+32px)] md:rounded-[24px]";

  return (
    <div className="mx-auto max-w-[1032px] px-4 pb-[110px] text-center md:pb-10">
      <h1 aria-live="polite" className="mt-1 mb-3 font-display text-[clamp(19px,5.7vw,24px)]/[1.2] md:mt-5 md:mb-5 md:text-[34px]/[1.2]">
        {ready ? <>Your {pack ? "wall" : "portrait"} is <span className="text-toy-red">ready</span></> : <>Unboxing <span className="text-toy-red">{pack ? "your wall" : "your portrait"}</span></>}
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
                <span className="block h-full rounded-full bg-toy-red motion-safe:transition-[width] motion-safe:duration-500" style={{ width: `${(pictures.length / total) * 100}%` }} />
              </span>
              <span className="text-[14px] font-bold">{pack ? `${pictures.length} of ${total} ready` : "Almost there"}</span>
            </div>
          )}
      </div>
      <div className={`mt-1 flex min-h-11 items-center justify-center gap-6 text-[14px] font-bold text-ink/75 ${ready ? "" : "invisible"}`}>
        {photo && (
          <PortraitDialog title={theme.name}
            label={<><Image src={photo} alt="" width={28} height={28} unoptimized className="size-7 -rotate-6 rounded-sm border-2 border-white object-cover shadow-sm" />Compare</>}
            className="inline-flex min-h-11 items-center gap-2 hover:text-ink">
            <div className="grid grid-cols-2 items-center gap-4 text-center sm:gap-8">
              <figure>
                <div className="relative mx-auto w-[86%] -rotate-3 bg-white p-2 pb-4 shadow-md before:absolute before:-top-2 before:left-1/3 before:h-4 before:w-1/3 before:rotate-6 before:bg-toy-yellow/80">
                  <Image src={photo} alt="Original upload" unoptimized width={350} height={400} className="max-h-[50dvh] w-full object-contain" />
                </div>
                <figcaption className="mt-4 text-sm font-bold">Your photo</figcaption>
              </figure>
              <figure>
                <div className={pack ? "grid grid-cols-2 gap-2" : ""}>
                  {pictures.slice(0, 4).map((src, i) => (
                    <Image key={i} src={src} alt={pack ? theme.scenes[i].label : theme.name} width={350} height={pack ? 350 : 466} unoptimized
                      className="mx-auto max-h-[50dvh] w-auto border-2 border-ink shadow-md" />
                  ))}
                </div>
                <figcaption className="mt-4 text-sm font-bold">{pack ? "Sample tiles" : "Your portrait"}</figcaption>
              </figure>
            </div>
          </PortraitDialog>
        )}
        <button type="button" onClick={onChangePhoto} className="inline-flex min-h-11 items-center gap-2 hover:text-ink">
          <ImagePlus size={16} aria-hidden /> Change photo
        </button>
      </div>
    </div>
  );
}
