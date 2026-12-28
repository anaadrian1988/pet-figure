import Image from "next/image";
import type { CSSProperties } from "react";
import { scenesOf, type PortraitScene, type PortraitTheme } from "@/lib/portraits";
import "./Wall.css";

export type FrameColour = "black" | "white" | "oak";

/** What hangs in a frame: a finished picture, a placeholder scene, or nothing yet. */
export type Picture = { src: string } | { scene: PortraitScene } | null;

const PLACEHOLDER_PET = "/portrait/example-pet.webp";

/** The tiles of each row stay together: 1 to 3 in a row, 2 × 2, 3 + 2, 3 × 2. */
const columnsFor = (count: number) => (count <= 3 ? count : count === 4 ? 2 : 3);

function Contents({ picture, sizes }: { picture: Picture; sizes: string }) {
  if (!picture) return null;
  if ("scene" in picture) return (
    <span className="portrait-placeholder" style={{ background: picture.scene.tint }}>
      <Image src={PLACEHOLDER_PET} alt="" width={420} height={557} sizes={sizes} />
      <span aria-hidden>{picture.scene.emoji}</span>
    </span>
  );
  // A visitor's own picture is a data address, which needs no resizing by Next.
  return <Image src={picture.src} alt="" fill sizes={sizes} unoptimized={picture.src.startsWith("data:")} className="portrait-arrive object-cover" />;
}

/** One framed picture of `width` × `height` cm. Off the wall, set --cm on a parent to give it a size. */
export function Framed({ picture, width, height, frame, sizes = "240px" }: {
  picture: Picture; width: number; height: number; frame: FrameColour; sizes?: string;
}) {
  return (
    <span className={`portrait-frame block frame-${frame}`} style={{ width: `calc(var(--cm) * ${width})`, height: `calc(var(--cm) * ${height})` }}>
      <Contents picture={picture} sizes={sizes} />
    </span>
  );
}

/**
 * `zoom`, `x` and `y` choose the part of the photo; `larger` hangs things bigger than life, for small pictures of the room.
 * Where phones and the web need different ones, set the variables of Wall.css with classes instead.
 */
type RoomProps = { zoom?: number; x?: number; y?: number; hang?: string; larger?: number; label: string; className?: string; sizes: string; eager?: boolean };

/** Framed pictures on the wall of a real room. All of them have the same size. */
export function Room({ pictures, width, height, frame, zoom, x, y, hang, larger, label, className = "", sizes, eager }: RoomProps & {
  pictures: readonly Picture[]; width: number; height: number; frame: FrameColour;
}) {
  const columns = columnsFor(pictures.length);
  const style = { "--zoom": zoom, "--x": x, "--y": y, "--hang": hang, "--larger": larger,
    // Bigger than life, the pictures only have to fit the space, so a low one makes them smaller.
    ...(larger && { "--unit": "min(1cqw, 1cqh)" }) } as CSSProperties;
  return (
    <span role="img" aria-label={label} className={`room block ${className}`} style={style}>
      <Image src="/portrait/room.webp" alt="" width={1000} height={1263} sizes={sizes} loading={eager ? "eager" : "lazy"} />
      <span className="room-wall" style={{ width: `calc(var(--cm) * ${columns * width + (columns - 1) * 3.4 + 0.1})` }}>
        {pictures.map((picture, i) => <Framed key={i} picture={picture} width={width} height={height} frame={frame} sizes={sizes} />)}
      </span>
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

/** The wall with only the top of the sofa: the pictures are what we sell, so they get the room. */
export const CLOSE_UP = { zoom: 1.75, x: 0.22, y: 0.32, hang: "42%", larger: 1.62 };

/** How a theme looks in the shop: its example on the wall. Packs show four tiles, or three when they have fewer. */
export function ThemeRoom({ theme, example = 0, ...room }: { theme: PortraitTheme; example?: number } & Omit<RoomProps, "label">) {
  const label = `Example of ${theme.name}`;
  if (theme.kind === "pack") {
    const scenes = scenesOf(theme);
    return <Room {...room} larger={(room.larger ?? 1) * 1.15} label={label} frame="black" width={20} height={20}
      pictures={scenes.slice(0, scenes.length < 4 ? 3 : 4).map((scene) => ({ scene }))} />;
  }
  const picture = theme.examples?.[example];
  return <Room {...room} label={label} frame={picture?.wide ? "oak" : "black"} width={picture?.wide ? 54 : 34} height={picture?.wide ? 40 : 46}
    pictures={[picture ?? { scene: theme.scene }]} />;
}
