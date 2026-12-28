import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { scenesOf, type PortraitScene, type PortraitTheme } from "@/lib/portraits";
import { BORDERS, railWidth, photoStyle, type Crop } from "@/lib/portraitPictures";
import "./Wall.css";

export type FrameColour = "black" | "white" | "oak";

/** What hangs in a frame: a finished picture, a placeholder scene, or nothing yet. */
export type Picture = { src: string; crop?: Crop } | { scene: PortraitScene } | null;

const PLACEHOLDER_PET = "/portrait/example-pet.webp";

/** The tiles of each row stay together: 1 to 3 in a row, 2 × 2, 3 + 2, 3 × 2. */
const columnsFor = (count: number) => (count <= 3 ? count : count === 4 ? 2 : 3);

export function Contents({ picture, sizes, eager }: { picture: Picture; sizes: string; eager?: boolean }) {
  const loading = eager ? "eager" : "lazy";
  if (!picture) return null;
  if ("scene" in picture) return (
    <span className="portrait-placeholder" style={{ background: picture.scene.tint }}>
      <Image src={PLACEHOLDER_PET} alt="" width={420} height={557} sizes={sizes} loading={loading} />
      <span aria-hidden>{picture.scene.emoji}</span>
    </span>
  );
  // A visitor's own picture is a data address, which needs no resizing by Next.
  return <Image src={picture.src} alt="" fill sizes={sizes} loading={loading} unoptimized={picture.src.startsWith("data:")} style={picture.crop ? photoStyle(picture.crop) : undefined} className="portrait-arrive object-cover" />;
}

/** One framed picture of `width` × `height` cm. Off the wall, set --cm on a parent to give it a size. */
export function Framed({ picture, width, height, frame, sizes = "240px", eager, children }: {
  children?: ReactNode; picture: Picture; width: number; height: number; frame: FrameColour; sizes?: string; eager?: boolean;
}) {
  const border = picture && "src" in picture && picture.crop?.border;
  const inset = border ? width * BORDERS[border] : 0;
  const art = children ?? <Contents picture={picture} sizes={sizes} eager={eager} />;
  return (
    <span className={`portrait-frame block frame-${frame}`} style={{ "--rail": railWidth(width), width: `calc(var(--cm) * ${width})`, height: `calc(var(--cm) * ${height})` } as CSSProperties}>
      <span className="absolute inset-(--rim) bg-white">
        <span className="absolute overflow-hidden" style={{ inset: `calc(var(--cm) * ${inset})` }}>{art}</span>
      </span>
    </span>
  );
}

/** `zoom`, `x` and `y` choose the part of the photo. Where these depend on the screen, set the variables of Wall.css with classes instead. */
type RoomProps = { zoom?: number; x?: number; y?: number; hang?: string; label: string; className?: string; sizes: string; eager?: boolean };

/** Framed pictures on the wall of a real room. All of them have the same size. */
export function Room({ pictures, width, height, frame, backdrop, columns = columnsFor(pictures.length), quality, zoom, x, y, hang, label, className = "", sizes, pictureSizes = sizes, eager, children }: RoomProps & {
  pictures: readonly Picture[]; backdrop?: string; width: number; height: number; frame: FrameColour; columns?: number; quality?: 75 | 90; pictureSizes?: string; children?: ReactNode;
}) {
  const style = { "--zoom": zoom, "--x": x, "--y": y, "--hang": hang } as CSSProperties;
  return (
    <span role="img" aria-label={label} className={`room block ${className}`} style={style}>
      {backdrop
        ? <span className="absolute inset-0"><Image src={backdrop} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" /></span>
        : <Image src="/portrait/room.webp" alt="" width={1824} height={2304} quality={quality} sizes={sizes} loading={eager ? "eager" : "lazy"} />}
      <span className="room-wall" style={{ width: `calc(var(--cm) * ${columns * width + (columns - 1) * 3.4 + 0.1})` }}>
        {pictures.map((picture, i) => <Framed key={i} picture={picture} width={width} height={height} frame={frame} sizes={pictureSizes} eager={eager} />)}
      </span>
      {children}
    </span>
  );
}

/** Six tiles in the photo that already has their frames in it: tall on phones, wide on the web. */
export function SixWall({ pictures, label, className = "" }: { pictures: readonly ({ src: string } | null)[]; label: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`six-wall ${className}`}>
      {pictures.map((picture, i) => {
        const place = { "--column": i % 3, "--line": Math.floor(i / 3) } as CSSProperties;
        return picture
          // eslint-disable-next-line @next/next/no-img-element -- the visitor's own picture, already small
          ? <img key={i} src={picture.src} alt="" className="six-wall-tile portrait-arrive" style={place} />
          : <span key={i} className="six-wall-tile" style={place} />;
      })}
      <picture>
        <source media="(min-width: 768px)" srcSet="/portrait/wall-six-wide.webp" />
        <img src="/portrait/wall-six-tall.webp" alt="" />
      </picture>
    </div>
  );
}

/**
 * How a theme looks in the shop: its example on the wall, with the photo it was made from (not on a small `thumb`).
 * A pack always shows four of its pictures; all of them only hang on the finished wall (WallReady).
 */
export function ThemeRoom({ theme, view, example = 0, className = "", ...room }: {
  theme: PortraitTheme; view: "wide" | "tall" | "step"; example?: number; className?: string; sizes: string; eager?: boolean;
}) {
  const pack = theme.kind === "pack";
  const picture = theme.examples?.[example];
  const backdrop = theme.setting?.[view === "step" ? "tall" : view] ?? theme.setting?.wide;
  const scenes = scenesOf(theme).slice(0, 4);
  const [width, height] = pack ? [20, 20] : picture?.wide ? [54, 40] : [34, 46];
  return (
    <Room {...room} backdrop={backdrop} label={`Example of ${theme.name}${picture ? `, ${picture.label}` : ""}`} className={`shop-${view} ${pack ? "shop-pack" : picture?.wide ? "shop-landscape" : ""} ${className}`}
      frame={picture?.wide ? "oak" : "black"} width={width} height={height}
      pictureSizes={pack ? "170px" : "(max-width: 767px) 50vw, 320px"}
      pictures={picture ? picture.pictures.map((src) => ({ src })) : scenes.map((scene) => ({ scene }))}>
      <span className="room-photo" aria-hidden>
        <Image src={picture?.photo ?? "/portrait/photo-dog.webp"} alt="" width={320} height={320} sizes="104px" loading={room.eager ? "eager" : "lazy"} />
      </span>
    </Room>
  );
}
