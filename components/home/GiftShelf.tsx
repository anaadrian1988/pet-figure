import type { CSSProperties } from "react";
import { CakeIcon, HeartIcon, HouseIcon, PawIcon, StarIcon } from "@/components/home/ToyIcons";

/**
 * The home page shelf: one wooden shelf with six gifts (figure, storybook, mug, T-shirt, keychain,
 * print) and a hanging label under each. The items carry a drawn symbol and a name, never a face
 * or a pet photo.
 *
 * Every item size is a multiple of `--u`, which the shelf sets from its own width, so all six
 * always fit on one shelf: 1.5px per unit on a wide screen, smaller on phones. No JavaScript.
 */

const INK = "#141414";
/** A length of `n` shelf units. */
const u = (n: number) => `calc(var(--u) * ${n})`;
const border = (n = 3) => `${u(n)} solid ${INK}`;
const shadow = `${u(3)} ${u(3)} 0 ${INK}`;
/** The soft shadow the items and the board cast straight down (not the hanging labels). */
const SOFT_SHADOW = "[filter:drop-shadow(0_10px_8px_rgba(70,45,20,.4))]";

function Label({ size, color = INK, shadowed, children }: { size: number; color?: string; shadowed?: boolean; children: React.ReactNode }) {
  return (
    <span
      className="font-display text-center"
      style={{ fontSize: u(size), lineHeight: 1.05, color, textShadow: shadowed ? `${u(1)} ${u(1)} 0 ${INK}` : undefined }}
    >
      {children}
    </span>
  );
}

const stack: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: u(3), height: "100%" };

/** The collector figure box, in red and yellow with a paw (the pet page keeps its own red and blue box). */
function FigureBox() {
  return (
    <div
      style={{ width: u(93), aspectRatio: "896 / 1152", border: border(), boxShadow: shadow, borderRadius: u(10), overflow: "hidden", background: "var(--toy-yellow)", position: "relative", transform: "rotate(-3deg)" }}
    >
      <div
        style={{ background: "var(--toy-red)", padding: `${u(4)} ${u(2)} ${u(9)}`, textAlign: "center", clipPath: "polygon(0 0,100% 0,100% 80%,50% 100%,0 80%)" }}
      >
        <div style={{ margin: `0 auto ${u(3)}`, width: "30%", height: u(4), borderRadius: 9, background: "rgba(20,20,20,.7)" }} />
        <p style={{ fontSize: u(5.1), color: "var(--toy-yellow)", fontWeight: 800, letterSpacing: ".1em", lineHeight: 1.2 }}>★ COLLECTOR ★</p>
        <Label size={9.3} color="#fff" shadowed>BISCUIT</Label>
      </div>
      <div
        style={{ margin: `${u(5)} auto 0`, width: u(49), aspectRatio: "1", borderRadius: "40%", border: `${u(2)} solid rgba(255,255,255,.7)`, background: "rgba(255,255,255,.25)", display: "grid", placeItems: "center" }}
      >
        <PawIcon size={u(34)} />
      </div>
      <div
        style={{
          position: "absolute", right: u(-6), top: "30%", width: u(28), aspectRatio: "1", background: "#3a86ff", transform: "rotate(12deg)",
          clipPath: "polygon(50% 0,61% 20%,85% 12%,80% 37%,100% 50%,80% 63%,85% 88%,61% 80%,50% 100%,39% 80%,15% 88%,20% 63%,0 50%,20% 37%,15% 12%,39% 20%)",
        }}
      />
    </div>
  );
}

function Storybook() {
  return (
    <div style={{ width: u(88), aspectRatio: "4 / 5", position: "relative", transform: "rotate(2deg)" }}>
      <div
        style={{ position: "absolute", inset: `${u(4)} ${u(-5)} ${u(-3)} ${u(6)}`, background: "repeating-linear-gradient(0deg,#fff 0 2px,#ddd 2px 3px)", border: border(), borderRadius: `${u(2)} ${u(8)} ${u(8)} ${u(2)}` }}
      />
      <div
        style={{ position: "absolute", inset: 0, border: border(), boxShadow: shadow, borderRadius: `${u(3)} ${u(9)} ${u(9)} ${u(3)}`, background: "#5bbf73", ...stack, gap: u(4), padding: `0 ${u(5)} 0 ${u(11)}`, overflow: "hidden" }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: u(7), background: "rgba(20,20,20,.25)" }} />
        <Label size={8} color="#fff" shadowed>LEO&apos;S<br />BIG DAY</Label>
        <div style={{ width: "58%", aspectRatio: "1", borderRadius: 999, background: "#fff6e5", border: border(2), display: "grid", placeItems: "center" }}>
          <StarIcon size={u(26)} />
        </div>
      </div>
    </div>
  );
}

function Mug() {
  return (
    <div style={{ position: "relative", width: u(72), marginRight: u(18) }}>
      <div
        style={{ aspectRatio: "1 / 1.08", border: border(), boxShadow: shadow, borderRadius: `${u(5)} ${u(5)} ${u(16)} ${u(16)}`, background: "#fff", overflow: "hidden", display: "flex", flexDirection: "column" }}
      >
        <div style={{ height: "9%", flex: "none", background: "#e63946", borderBottom: border(2) }} />
        <div style={{ flex: 1, padding: u(4) }}>
          <div style={stack}>
            <HeartIcon size={u(28)} />
            <Label size={7}>EMMA &amp;<br />BISCUIT</Label>
          </div>
        </div>
      </div>
      <div
        style={{ position: "absolute", right: u(-18), top: "24%", width: u(21), height: "44%", border: border(), borderLeft: "none", borderRadius: "0 999px 999px 0" }}
      />
    </div>
  );
}

const TEE = "polygon(32% 0,68% 0,100% 17%,88% 40%,79% 34%,79% 100%,21% 100%,21% 34%,12% 40%,0 17%)";

function TShirt() {
  return (
    <div style={{ width: u(88), display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: "22%", height: u(10.6), border: border(), borderBottom: "none", borderRadius: "999px 999px 0 0" }} />
      <div style={{ width: "100%", aspectRatio: "1 / 0.95", filter: `drop-shadow(${u(3)} ${u(3)} 0 ${INK})` }}>
        <div style={{ width: "100%", height: "100%", background: INK, clipPath: TEE, display: "grid" }}>
          <div style={{ margin: u(3), background: "var(--toy-yellow)", clipPath: TEE, padding: "16% 24% 4%" }}>
            <div style={stack}>
              <CakeIcon size={u(21)} />
              <Label size={7}>LEO IS 5!</Label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Keychain() {
  return (
    <div style={{ width: u(58), display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{ width: u(24.6), aspectRatio: "1", border: `${u(4)} solid #a7adb4`, borderRadius: 999, boxShadow: "inset 0 0 0 1px #6b7280, 0 0 0 1px #6b7280" }}
      />
      <div style={{ width: u(3), height: u(8.8), background: "repeating-linear-gradient(#a7adb4 0 3px,#6b7280 3px 4px)" }} />
      <div
        style={{ width: "100%", aspectRatio: "1", border: border(), boxShadow: shadow, borderRadius: "50%", background: "#f4a7b9", position: "relative", overflow: "hidden" }}
      >
        <div style={stack}>
          <PawIcon size={u(23)} />
          <Label size={6}>BISCUIT</Label>
        </div>
        <div style={{ position: "absolute", left: "14%", top: "10%", width: "14%", height: "40%", borderRadius: 999, background: "rgba(255,255,255,.55)", transform: "rotate(25deg)" }} />
      </div>
    </div>
  );
}

function FramedPrint() {
  return (
    <div
      style={{ width: u(88), aspectRatio: "4 / 5", border: border(), boxShadow: shadow, borderRadius: u(4), background: "linear-gradient(135deg,#d39a5e,#a8692f)", padding: u(7) }}
    >
      <div style={{ width: "100%", height: "100%", border: border(2), background: "#fffaf0", padding: u(5.3) }}>
        <div style={{ width: "100%", height: "100%", background: "linear-gradient(#cfe3ff,#eef5ff)", overflow: "hidden" }}>
          <div style={stack}>
            <HouseIcon size={u(32)} />
            <Label size={7}>MIA, SAM<br />&amp; LEO</Label>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A small sign at the end of the phone shelf, standing in for the items phones leave out. */
function AndMore() {
  return (
    <div
      style={{ width: u(58), aspectRatio: "3 / 4", border: border(), boxShadow: shadow, borderRadius: u(6), background: "#fff", transform: "rotate(3deg)", ...stack, gap: u(4) }}
    >
      <div style={{ width: u(26), aspectRatio: "1", borderRadius: 999, background: "var(--toy-red)", border: border(2), display: "grid", placeItems: "center" }}>
        <Label size={14} color="#fff">+</Label>
      </div>
      <Label size={8}>AND<br />MORE</Label>
    </div>
  );
}

/**
 * `phone`: whether the item shows on phones. Phones show four items and an "and more" sign, so the
 * items are about half as big again; tablets and wider screens show all six.
 */
const ITEMS: { label: string; tilt: number; item: React.ReactNode; phone: "both" | "only" | "never"; bracket?: "after" | "before" }[] = [
  { label: "Figure", tilt: -6, item: <FigureBox />, phone: "both", bracket: "after" },
  { label: "Storybook", tilt: 4, item: <Storybook />, phone: "both" },
  { label: "Mug", tilt: -3, item: <Mug />, phone: "both" },
  { label: "T-shirt", tilt: 5, item: <TShirt />, phone: "both" },
  { label: "Keychain", tilt: -4, item: <Keychain />, phone: "never" },
  { label: "Print", tilt: 3, item: <FramedPrint />, phone: "never", bracket: "before" },
  { label: "More", tilt: -4, item: <AndMore />, phone: "only", bracket: "before" },
];
const SHOWN = { both: "flex", only: "flex sm:hidden", never: "hidden sm:flex" };

/**
 * A bracket under the shelf board, in the middle of the gap between the first two items (`after`
 * the first) or the last two (`before` the last), so it always falls between two labels at any
 * screen size. The same black wedge as before, flat against the board.
 */
function Bracket({ side }: { side: "after" | "before" }) {
  const gapMiddle = `calc(100% + ${u(9)} - 5px)`;
  return (
    <div
      className="absolute top-[calc(100%+18px)] h-3 w-2.5 bg-ink"
      style={
        side === "after"
          ? { left: gapMiddle, clipPath: "polygon(0 0, 100% 0, 0 100%)" }
          : { right: gapMiddle, clipPath: "polygon(0 0, 100% 0, 100% 100%)" }
      }
    />
  );
}

export default function GiftShelf() {
  return (
    <section className="mx-auto mt-6 max-w-5xl px-4" aria-label="Gifts we make: figure, storybook, mug, T-shirt, keychain and print">
      <div
        // The width of the items plus the gaps between them, in units: 490 for the phone shelf, 620 for six items.
        className="relative pb-[46px] [--u:min(1.5px,calc(100cqw/490))] [container-type:inline-size] sm:[--u:min(1.5px,calc(100cqw/620))]"
        aria-hidden
      >
        <div className="flex items-end justify-center" style={{ gap: u(18), paddingTop: u(20) }}>
          {ITEMS.map(({ label, tilt, item, phone, bracket }) => (
            <div key={label} className={`relative flex-none items-end ${SHOWN[phone]}`}>
              <div className={SOFT_SHADOW}>{item}</div>
              {bracket && <Bracket side={bracket} />}
              {/* The label hangs on a string under the shelf board, centred on its item. */}
              <div
                className="absolute left-1/2 top-[calc(100%+24px)] flex flex-col items-center"
                style={{ transform: `translateX(-50%) rotate(${tilt}deg)`, transformOrigin: "center top" }}
              >
                <div className="h-[9px] w-[1.5px] bg-ink" />
                <div className="whitespace-nowrap rounded-[3px_3px_6px_6px] border-2 border-ink bg-toy-yellow px-1 text-[9px] font-black shadow-[2px_2px_0_#141414] sm:px-1.5 sm:py-px sm:text-[10px]">
                  {label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* The oak board (its brackets hang from the items above, see Bracket). */}
        <div
          className={`relative h-[18px] rounded-[3px] border-[3px] border-ink shadow-[0_5px_0_#141414] ${SOFT_SHADOW}`}
          style={{ background: "repeating-linear-gradient(90deg,#c98a4b 0 26px,#bf7f40 26px 30px,#cf9457 30px 58px)" }}
        />
      </div>
    </section>
  );
}
