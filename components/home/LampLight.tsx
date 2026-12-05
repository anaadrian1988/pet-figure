"use client";

import { useState } from "react";

/**
 * A dome pendant lamp on the left of the hero, its wire tied to the "D" of the logo, leaning
 * towards the shelf and lighting it with a warm beam. Clicking the lamp switches it off and on.
 *
 * The geometry is CSS variables, set per screen size on both layers:
 * - `--lamp-x`: where the lamp hangs, from the left of the hero's content;
 * - `--lean`: how far it leans to the right, so the beam falls down and a little right;
 * - `--beam-len`: how far the beam reaches, a bit past the shelf;
 * - `--mouth-x` / `--mouth-y`: the middle of the shade's opening, where the beam starts
 *   (34px from the lamp's top along its lean).
 *
 * The beam sits behind the text and items (the page's <main> is isolated), so they stay crisp;
 * the lamp and wire sit above, so the lamp can be clicked.
 */
const VARS =
  "[--lamp-x:34px] [--lean:10deg] [--beam-len:420px] sm:[--lamp-x:150px] sm:[--lean:15deg] sm:[--beam-len:430px] lg:[--lean:18deg] lg:[--beam-len:480px] " +
  "[--mouth-x:calc(var(--lamp-x)+34px*sin(var(--lean)))] [--mouth-y:calc(22px+34px*cos(var(--lean)))]";
const GEOMETRY = `mx-auto max-w-5xl px-4 ${VARS}`;

/** The lamp's light: white, at a given strength. */
const light = (a: number) => `rgba(255,255,255,${a})`;

/**
 * The beam's shape: one soft cone leaving the shade along the lamp's lean, as wide as the shade's
 * opening where it starts, falling mostly down and a little to the right, and wide and misty enough
 * to light the shelf from the first item (the Biscuit figure) onwards.
 */
function Beam({ gradient }: { gradient: string }) {
  return (
    <div
      className="absolute -translate-x-1/2 blur-[12px] [rotate:calc(-1*var(--lean))] [transform-origin:50%_0]"
      style={{ left: "var(--mouth-x)", top: "var(--mouth-y)", width: "calc(var(--beam-len) * 1.5)", height: "var(--beam-len)" }}
    >
      <div className="h-full" style={{ clipPath: "polygon(calc(50% - 15px) 0, calc(50% + 15px) 0, 100% 100%, 0 100%)", background: gradient }} />
    </div>
  );
}

export default function LampLight() {
  const [on, setOn] = useState(true);

  return (
    <>
      {/* The room is a touch dimmer around the lamp, so its white light shows on the cream page: a soft
          oval around the beam, fading back to the page's cream, so the far right of wide screens stays
          plain. It spans the full page width; its middle is the beam's, measured from the page edge
          (the hero's content starts at the 1024px column's left edge plus 16px of padding). */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 top-[-70px] -z-10 transition-opacity duration-500 ${VARS} ${on ? "opacity-100" : "opacity-0"}`}
        style={{
          background:
            "radial-gradient(ellipse 740px 400px at calc(max(0px, (100% - 1024px) / 2) + 16px + var(--mouth-x) + 110px) 200px, #f4e8d3 40%, rgba(244,232,211,0))",
        }}
      />

      {/* The light: behind everything, fading out when the lamp is off. */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-[60px] top-0 -z-10 transition-opacity duration-500 ${GEOMETRY} ${on ? "opacity-100" : "opacity-0"}`}
      >
        <div className="relative h-full">
          {/* The beam, brightest at the bulb and fading both on the way down and towards its edges. */}
          <Beam
            gradient={`radial-gradient(ellipse 55% 100% at 50% 0, ${light(1)}, ${light(0.85)} 20%, ${light(0.55)} 50%, ${light(0.25)} 80%, ${light(0)})`}
          />
          {/* A small glow right at the bulb. */}
          <div
            className="absolute h-[60px] w-[60px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: "var(--mouth-x)", top: "var(--mouth-y)", background: `radial-gradient(closest-side, ${light(1)}, ${light(0)})` }}
          />
        </div>
      </div>

      {/* The light hitting the items: the same beam in front of the shelf, only as high as the items (`--lit-h`) so the text is untouched,
          softly brightening their colours where it lands (soft light keeps the black outlines black). */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-[60px] top-0 z-[5] mix-blend-soft-light transition-opacity duration-500 [--lit-h:85px] sm:[--lit-h:175px] lg:[--lit-h:215px] [mask-image:linear-gradient(to_top,black_var(--lit-h),transparent_calc(var(--lit-h)+30px))] ${GEOMETRY} ${on ? "opacity-100" : "opacity-0"}`}
      >
        <div className="relative h-full">
          <Beam gradient={`linear-gradient(${light(0.85)}, ${light(0.85)} 80%, ${light(0)})`} />
        </div>
      </div>

      {/* The wire and the lamp: above the text, so the lamp can be clicked. */}
      <div className={`pointer-events-none absolute inset-x-0 top-0 z-10 ${GEOMETRY}`}>
        <div className="relative">
          {/* The wire, from a knot under the "D" down to the lamp: towards the left on phones, the right on wider screens. */}
          <svg aria-hidden className="absolute left-0 top-[-26px] overflow-visible sm:hidden" width="90" height="50" viewBox="0 0 90 50">
            <path d="M82 2 C 80 34, 40 14, 34 26 V 48" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
            <circle cx="82" cy="2" r="3" fill="#141414" />
          </svg>
          <svg aria-hidden className="absolute left-0 top-[-26px] hidden overflow-visible sm:block" width="160" height="50" viewBox="0 0 160 50">
            <path d="M82 2 C 92 40, 140 18, 150 24 V 48" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
            <circle cx="82" cy="2" r="3" fill="#141414" />
          </svg>
          {/* The lamp, leaning towards the shelf: a socket, a red dome shade, the dark inside of its rim and the bulb. */}
          <button
            type="button"
            onClick={() => setOn((o) => !o)}
            aria-pressed={on}
            aria-label={on ? "Switch the lamp off" : "Switch the lamp on"}
            className="pointer-events-auto absolute top-[22px] block -translate-x-1/2 cursor-pointer [rotate:calc(-1*var(--lean))] [transform-origin:50%_0]"
            style={{ left: "var(--lamp-x)" }}
          >
            <svg aria-hidden width="50" height="46" viewBox="0 0 60 55" className="block">
              <rect x="25" y="1.5" width="10" height="9" rx="2" fill="#141414" />
              <path
                d="M6 41 C 6 22, 16 10, 30 10 C 44 10, 54 22, 54 41 Z"
                fill="color-mix(in srgb, var(--toy-red) 72%, #fff6e5)"
                stroke="#141414"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M15 33 C 15 24, 19 18, 25 16" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
              <circle cx="30" cy="44" r="7" fill={on ? "#fff8d6" : "#d8d2c4"} stroke="#141414" strokeWidth="2.5" className="transition-[fill] duration-500" />
              <ellipse cx="30" cy="41" rx="24" ry="4.5" fill="#7a2c24" stroke="#141414" strokeWidth="3" />
              <path d="M23 43.5 A 7 7 0 0 0 37 43.5" fill={on ? "#fff8d6" : "#d8d2c4"} stroke="#141414" strokeWidth="2.5" className="transition-[fill] duration-500" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
