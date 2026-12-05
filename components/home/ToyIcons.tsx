/**
 * Small drawn symbols in the toy style (black outline, flat colour) used on the home page
 * instead of faces or pet photos. Each one is a 40x40 viewBox scaled to `size`.
 */

const INK = "#141414";

function Svg({ size, children, viewBox = "0 0 40 40" }: { size: string; children: React.ReactNode; viewBox?: string }) {
  return (
    <svg
      viewBox={viewBox}
      style={{ width: size, height: "auto", display: "block", overflow: "visible" }}
      stroke={INK}
      strokeWidth={2.5}
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function StarIcon({ size }: { size: string }) {
  return (
    <Svg size={size}>
      <polygon points="20,4 24.7,14.5 36,15.5 27.5,23 30,34 20,28 10,34 12.5,23 4,15.5 15.3,14.5" fill="#ffd60a" />
    </Svg>
  );
}

export function HeartIcon({ size }: { size: string }) {
  return (
    <Svg size={size}>
      <path d="M20 34 L6 20 A7.5 7.5 0 0 1 20 9 A7.5 7.5 0 0 1 34 20 Z" fill="#e63946" />
    </Svg>
  );
}

export function PawIcon({ size, color = "#7a4a2a" }: { size: string; color?: string }) {
  return (
    <Svg size={size}>
      <ellipse cx="20" cy="27" rx="9" ry="7" fill={color} />
      <circle cx="10" cy="16" r="4" fill={color} />
      <circle cx="16.5" cy="9.5" r="4" fill={color} />
      <circle cx="23.5" cy="9.5" r="4" fill={color} />
      <circle cx="30" cy="16" r="4" fill={color} />
    </Svg>
  );
}

export function CakeIcon({ size }: { size: string }) {
  return (
    <Svg size={size}>
      <rect x="7" y="18" width="26" height="15" rx="3" fill="#ff8fb8" />
      <path d="M7 22 q3.25 4 6.5 0 t6.5 0 t6.5 0 t6.5 0 V21 a3 3 0 0 0 -3 -3 H10 a3 3 0 0 0 -3 3 Z" fill="#fff" />
      <rect x="18.5" y="9" width="3" height="9" fill="#3a86ff" />
      <ellipse cx="20" cy="5.5" rx="2.5" ry="3.3" fill="#ff9f1c" />
    </Svg>
  );
}

export function HouseIcon({ size }: { size: string }) {
  return (
    <Svg size={size}>
      <rect x="10" y="19" width="20" height="15" fill="#ffd60a" />
      <polygon points="5,21 20,7 35,21" fill="#e63946" />
      <rect x="17" y="25" width="6" height="9" fill="#3a86ff" />
    </Svg>
  );
}

/** Two grown-ups and a kid, no faces: the "Humans" tile. */
export function HumansIcon({ size }: { size: string }) {
  return (
    <Svg size={size} viewBox="0 0 64 40">
      <path d="M2 38 v-3 a11 9.5 0 0 1 22 0 v3 Z" fill="#5bbf73" />
      <circle cx="13" cy="15" r="7" fill="#c68e7a" />
      <path d="M6.2 14 a7 7 0 0 1 13.6 0 q-3.4 -2.6 -6.8 -1.3 q-3.4 -1.3 -6.8 1.3 Z" fill="#2c1b18" />
      <path d="M40 38 v-3 a11 9.5 0 0 1 22 0 v3 Z" fill="#e63946" />
      <circle cx="51" cy="15" r="7" fill="#ffd9b8" />
      <path d="M44 15 a7 7.5 0 0 1 14 0 l1 8 q-2 -1 -3 -3 v-6 q-4 -2.5 -9 0 v6 q-1 2 -3 3 Z" fill="#d6b370" />
      <path d="M22 38 v-2.5 a10 8 0 0 1 20 0 v2.5 Z" fill="#3a86ff" />
      <circle cx="32" cy="21" r="6" fill="#f1c3a5" />
      <path d="M26.2 20 a6 6 0 0 1 11.6 0 q-2.9 -2.2 -5.8 -1.1 q-2.9 -1.1 -5.8 1.1 Z" fill="#a55728" />
    </Svg>
  );
}
