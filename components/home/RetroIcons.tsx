const INK = "#141414";

/** Unmistakable double stepping paw-prints (🐾) in crisp retro vector style. */
export function RetroPawsIcon({
  fill = "#141414",
  padStroke = "none",
  size = 20,
  className = "inline-block -mt-0.5 mr-1.5",
}: {
  fill?: string;
  padStroke?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 26" fill="none" aria-hidden className={className}>
      <g transform="translate(8.5, 17.5) rotate(-18)" fill={fill} stroke={padStroke} strokeWidth={padStroke === "none" ? 0 : 1.4}>
        <path d="M0 -1.5 C-3.2 -1.5 -5 1.2 -5 3.3 C-5 4.8 -3.7 5.6 -2.2 5.6 C-1.1 5.6 -0.6 5 0 5 C0.6 5 1.1 5.6 2.2 5.6 C3.7 5.6 5 4.8 5 3.3 C5 1.2 3.2 -1.5 0 -1.5 Z" />
        <ellipse cx="-4.6" cy="-2.5" rx="1.6" ry="2.2" transform="rotate(-22 -4.6 -2.5)" />
        <ellipse cx="-1.6" cy="-4.8" rx="1.65" ry="2.3" transform="rotate(-6 -1.6 -4.8)" />
        <ellipse cx="1.6" cy="-4.8" rx="1.65" ry="2.3" transform="rotate(6 1.6 -4.8)" />
        <ellipse cx="4.6" cy="-2.5" rx="1.6" ry="2.2" transform="rotate(22 4.6 -2.5)" />
      </g>
      <g transform="translate(19.8, 9.5) rotate(16) scale(0.92)" fill={fill} stroke={padStroke} strokeWidth={padStroke === "none" ? 0 : 1.4}>
        <path d="M0 -1.5 C-3.2 -1.5 -5 1.2 -5 3.3 C-5 4.8 -3.7 5.6 -2.2 5.6 C-1.1 5.6 -0.6 5 0 5 C0.6 5 1.1 5.6 2.2 5.6 C3.7 5.6 5 4.8 5 3.3 C5 1.2 3.2 -1.5 0 -1.5 Z" />
        <ellipse cx="-4.6" cy="-2.5" rx="1.6" ry="2.2" transform="rotate(-22 -4.6 -2.5)" />
        <ellipse cx="-1.6" cy="-4.8" rx="1.65" ry="2.3" transform="rotate(-6 -1.6 -4.8)" />
        <ellipse cx="1.6" cy="-4.8" rx="1.65" ry="2.3" transform="rotate(6 1.6 -4.8)" />
        <ellipse cx="4.6" cy="-2.5" rx="1.6" ry="2.2" transform="rotate(22 4.6 -2.5)" />
      </g>
    </svg>
  );
}

export function MiniDoorIcon({ kind, onDark = false }: { kind: "paw" | "humans"; onDark?: boolean }) {
  if (kind === "paw") {
    return onDark ? <RetroPawsIcon fill="#ffd60a" padStroke={INK} size={22} /> : <RetroPawsIcon fill={INK} size={20} />;
  }
  return (
    <svg width="21" height="19" viewBox="0 0 26 24" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="inline-block -mt-0.5 mr-1.5" aria-hidden>
      <circle cx="9" cy="8" r="3.8" fill="#ffd60a" />
      <path d="M3 20 C3 15.8 15 15.8 15 20 Z" fill="#bfe3ff" />
      <circle cx="17.5" cy="9" r="3.3" fill="#f9bfb6" />
      <path d="M12.5 20 C12.5 16.3 23 16.3 23 20 Z" fill={onDark ? "#fff" : "#e5262e"} />
    </svg>
  );
}

export function VectorStepIcon({ kind }: { kind: "palette" | "camera" | "gift" | "truck" }) {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {kind === "palette" && (
        <>
          <path d="M18 5 C10.3 5 4 10.8 4 18 C4 25.2 9.8 31 17 31 C19.2 31 21 29.3 21 27.2 C21 26.1 20.5 25.2 20 24.4 C19.5 23.6 20 22.3 21.3 22.3 H24 C28.4 22.3 32 18.8 32 14.5 C32 9.2 25.7 5 18 5 Z" fill="#ffd60a" />
          <circle cx="11.5" cy="15.5" r="2.2" fill="#e5262e" />
          <circle cx="17.5" cy="11.5" r="2.2" fill="#2563eb" />
          <circle cx="24" cy="14" r="2.2" fill="#4eb869" />
          <circle cx="12.5" cy="22.5" r="2.2" fill="#fff" />
        </>
      )}
      {kind === "camera" && (
        <>
          <rect x="4" y="10" width="28" height="20" rx="5" fill="#bfe3ff" />
          <path d="M12 10 L14.5 6 H21.5 L24 10 Z" fill="#ffd60a" />
          <circle cx="18" cy="20" r="6" fill="#fff" />
          <circle cx="18" cy="20" r="2.8" fill="#e5262e" />
          <circle cx="27" cy="14.5" r="1.3" fill={INK} stroke="none" />
        </>
      )}
      {kind === "gift" && (
        <>
          <rect x="6" y="15" width="24" height="16" rx="3" fill="#f9bfb6" />
          <rect x="4" y="10" width="28" height="6" rx="2.5" fill="#e5262e" />
          <rect x="15.5" y="10" width="5" height="21" fill="#ffd60a" />
          <path d="M18 10 C13 10 10 5 14 4 C17 3.2 18 7 18 10 Z" fill="#ffd60a" />
          <path d="M18 10 C23 10 26 5 22 4 C19 3.2 18 7 18 10 Z" fill="#ffd60a" />
        </>
      )}
      {kind === "truck" && (
        <>
          <rect x="3" y="9" width="19" height="15" rx="3" fill="#ffd60a" />
          <path d="M22 14 H28.5 L33 19.5 V24 H22 Z" fill="#c6ebd4" />
          <circle cx="10.5" cy="26" r="3.8" fill="#fff" />
          <circle cx="27.5" cy="26" r="3.8" fill="#fff" />
          <path d="M8 15 H16" />
        </>
      )}
    </svg>
  );
}

/** Crisp toy-style SVG replacement for OS emojis inside ThemeAisles cards. */
export function RetroEmojiSvg({ emoji, size = 34 }: { emoji: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke={INK} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {emoji === "🛁" && (
        <>
          <circle cx="11" cy="11" r="3.5" fill="#bfe3ff" />
          <circle cx="18" cy="9.5" r="4" fill="#fff" />
          <circle cx="25" cy="12" r="3" fill="#bfe3ff" />
          <path d="M5 17 H31 V22 A7 7 0 0 1 24 29 H12 A7 7 0 0 1 5 22 Z" fill="#fff" />
          <line x1="10" y1="29" x2="8.5" y2="32" />
          <line x1="26" y1="29" x2="27.5" y2="32" />
        </>
      )}
      {emoji === "🧼" && (
        <>
          <rect x="7" y="13" width="22" height="14" rx="6" transform="rotate(-10 18 20)" fill="#f9bfb6" />
          <circle cx="26" cy="9" r="2.8" fill="#bfe3ff" />
          <circle cx="11" cy="9.5" r="1.8" fill="#fff" />
        </>
      )}
      {emoji === "🪥" && (
        <>
          <path d="M8 28 L26 10" strokeWidth="4" stroke="#e5262e" />
          <path d="M8 28 L26 10" strokeWidth="2.3" />
          <path d="M21 15 L17 11 L22 6 L26 10 Z" fill="#bfe3ff" />
        </>
      )}
      {emoji === "📰" && (
        <>
          <rect x="7" y="7" width="22" height="22" rx="3" fill="#fff6e5" />
          <rect x="11" y="11" width="14" height="5" fill="#e5262e" />
          <line x1="11" y1="20" x2="25" y2="20" />
          <line x1="11" y1="24" x2="21" y2="24" />
        </>
      )}
      {emoji === "🎄" && (
        <>
          <rect x="15.5" y="26" width="5" height="5" fill="#8c5327" />
          <polygon points="18,5 8,17 13,17 6,26 30,26 23,17 28,17" fill="#4eb869" />
          <circle cx="15" cy="19" r="1.8" fill="#e5262e" />
          <circle cx="21" cy="22" r="1.8" fill="#ffd60a" />
        </>
      )}
      {emoji === "🎁" && (
        <>
          <rect x="7" y="15" width="22" height="15" rx="2.5" fill="#ffd60a" />
          <rect x="5.5" y="10.5" width="25" height="5" rx="2" fill="#e5262e" />
          <rect x="16" y="10.5" width="4" height="19.5" fill="#e5262e" />
          <path d="M18 10.5 C13 10.5 11 6 14.5 5 C17 4.5 18 8 18 10.5 Z" fill="#ffd60a" />
          <path d="M18 10.5 C23 10.5 25 6 21.5 5 C19 4.5 18 8 18 10.5 Z" fill="#ffd60a" />
        </>
      )}
      {emoji === "⛄" && (
        <>
          <circle cx="18" cy="24" r="7.5" fill="#fff" />
          <circle cx="18" cy="13" r="5.5" fill="#fff" />
          <rect x="13" y="5" width="10" height="3.5" fill={INK} />
          <path d="M18 13 L23 14.5 L18 15.5 Z" fill="#ff9f1c" strokeWidth="1.5" />
        </>
      )}
      {emoji === "🧦" && (
        <>
          <path d="M14 7 H24 V20 C24 25 20 28 15 28 H11 A4 4 0 0 1 11 20 H14 Z" fill="#e5262e" />
          <rect x="13" y="6" width="12" height="4.5" rx="2" fill="#fff" />
        </>
      )}
      {emoji === "👑" && (
        <>
          <path d="M6 26 L8.5 11 L14.5 17.5 L18 9 L21.5 17.5 L27.5 11 L30 26 Z" fill="#ffd60a" />
          <rect x="6" y="26" width="24" height="4" rx="2" fill="#e5262e" />
          <circle cx="18" cy="20.5" r="2" fill="#2563eb" />
        </>
      )}
      {emoji === "🎬" && (
        <>
          <rect x="6" y="14" width="24" height="16" rx="2.5" fill={INK} />
          <rect x="6" y="8" width="24" height="6" rx="1.5" fill="#ffd60a" />
          <line x1="12" y1="8" x2="15" y2="14" />
          <line x1="20" y1="8" x2="23" y2="14" />
          <polygon points="15,18.5 15,25.5 22,22" fill="#fff" stroke="#fff" strokeWidth="1.5" />
        </>
      )}
      {emoji === "🍿" && (
        <>
          <circle cx="13" cy="12" r="4" fill="#ffd60a" />
          <circle cx="18" cy="10" r="4.5" fill="#fff6e5" />
          <circle cx="23" cy="12" r="4" fill="#ffd60a" />
          <polygon points="9,15 27,15 24.5,30 11.5,30" fill="#fff" />
          <line x1="15" y1="15" x2="16" y2="30" stroke="#e5262e" strokeWidth="3" />
          <line x1="21" y1="15" x2="20" y2="30" stroke="#e5262e" strokeWidth="3" />
        </>
      )}
      {emoji === "🎈" && (
        <>
          <ellipse cx="18" cy="15" rx="7.5" ry="9" fill="#e5262e" />
          <path d="M18 24 Q20 28 17 32" fill="none" />
          <path d="M14 11 A4 5 0 0 1 17 9" stroke="#fff" strokeWidth="2" />
        </>
      )}
      {emoji === "🌈" && (
        <>
          <path d="M6 25 A12 12 0 0 1 30 25" stroke="#e5262e" strokeWidth="3.5" fill="none" />
          <path d="M9.5 25 A8.5 8.5 0 0 1 26.5 25" stroke="#ffd60a" strokeWidth="3.5" fill="none" />
          <path d="M13 25 A5 5 0 0 1 23 25" stroke="#2563eb" strokeWidth="3.5" fill="none" />
        </>
      )}
      {emoji === "🕶️" && (
        <>
          <path d="M4 15 H16 L14.5 23 H6.5 Z" fill={INK} />
          <path d="M20 15 H32 L29.5 23 H21.5 Z" fill={INK} />
          <line x1="16" y1="16.5" x2="20" y2="16.5" />
          <line x1="7.5" y1="17.5" x2="10.5" y2="20.5" stroke="#fff" strokeWidth="1.8" />
        </>
      )}
      {emoji === "⭐" && (
        <polygon points="18,5 21.8,13.5 31,14.5 24,20.8 26,30 18,25 10,30 12,20.8 5,14.5 14.2,13.5" fill="#ffd60a" />
      )}
      {emoji === "📸" && (
        <>
          <rect x="5" y="11" width="26" height="18" rx="4" fill="#bfe3ff" />
          <circle cx="18" cy="20" r="5.5" fill="#fff" />
          <circle cx="18" cy="20" r="2.3" fill="#e5262e" />
          <path d="M25 6 L27 9 M31 8 L28 10" stroke="#ffd60a" strokeWidth="2.5" />
        </>
      )}
      {emoji === "💅" && <polygon points="18,6 28,15 18,30 8,15" fill="#f9bfb6" />}
      {emoji === "🏰" && (
        <>
          <rect x="8" y="15" width="20" height="15" fill="#dcd0f7" />
          <rect x="7" y="9" width="6" height="8" fill="#ffd60a" />
          <rect x="23" y="9" width="6" height="8" fill="#ffd60a" />
          <path d="M15 30 V22 A3 3 0 0 1 21 22 V30 Z" fill="#e5262e" />
        </>
      )}
      {emoji === "💎" && (
        <>
          <polygon points="11,9 25,9 31,16 18,29 5,16" fill="#bfe3ff" />
          <polyline points="5,16 31,16" />
          <polyline points="11,9 18,29 25,9" />
        </>
      )}
      {(emoji === "🐕" || emoji === "🐶") && (
        <>
          <ellipse cx="9.5" cy="17" rx="3.2" ry="5.5" transform="rotate(15 9.5 17)" fill="#8c5327" />
          <ellipse cx="26.5" cy="17" rx="3.2" ry="5.5" transform="rotate(-15 26.5 17)" fill="#8c5327" />
          <circle cx="18" cy="19" r="9.5" fill="#e3a869" />
          <circle cx="15" cy="17.5" r="1.3" fill={INK} stroke="none" />
          <circle cx="21" cy="17.5" r="1.3" fill={INK} stroke="none" />
          <ellipse cx="18" cy="21" rx="2" ry="1.4" fill={INK} stroke="none" />
        </>
      )}
      {emoji === "✏️" && (
        <>
          <polygon points="24,6 30,12 13,29 6,30 7,23" fill="#ffd60a" />
          <polygon points="24,6 30,12 27,15 21,9" fill="#f9bfb6" />
          <polygon points="6,30 10,29.5 6.5,26" fill={INK} />
        </>
      )}
      {emoji === "🌳" && (
        <>
          <rect x="15.5" y="22" width="5" height="8" fill="#8c5327" />
          <circle cx="18" cy="15" r="8.5" fill="#4eb869" />
          <circle cx="12.5" cy="17.5" r="5.5" fill="#4eb869" />
          <circle cx="23.5" cy="17.5" r="5.5" fill="#4eb869" />
        </>
      )}
      {emoji === "🏡" && (
        <>
          <rect x="9" y="17" width="18" height="13" fill="#fff6e5" />
          <polygon points="5,18 18,7 31,18" fill="#e5262e" />
          <rect x="15.5" y="22" width="5" height="8" fill="#ffd60a" />
        </>
      )}
      {emoji === "🎨" && (
        <>
          <circle cx="18" cy="18" r="11" fill="#ffd60a" />
          <circle cx="14" cy="14" r="2" fill="#e5262e" />
          <circle cx="21" cy="13" r="2" fill="#2563eb" />
          <circle cx="23" cy="19" r="2" fill="#4eb869" />
          <circle cx="15" cy="22" r="2.2" fill="#fff" />
        </>
      )}
      {emoji === "💥" && (
        <polygon points="18,4 22,12 31,9 26,17 32,24 23,24 21,32 16,25 7,28 11,19 5,12 14,13" fill="#ffd60a" />
      )}
      {emoji === "🦸" && (
        <>
          <rect x="7" y="13" width="22" height="10" rx="5" fill="#e5262e" />
          <circle cx="13" cy="18" r="2.5" fill="#fff" />
          <circle cx="23" cy="18" r="2.5" fill="#fff" />
        </>
      )}
      {emoji === "⚡" && (
        <polygon points="20,5 9,20 17,20 15,31 27,16 19,16" fill="#ffd60a" />
      )}
      {emoji === "🛡️" && (
        <>
          <path d="M8 8 H28 V18 C28 25.5 18 31 18 31 C18 31 8 25.5 8 18 Z" fill="#2563eb" />
          <path d="M18 8 V31" stroke="#ffd60a" strokeWidth="3" />
        </>
      )}
      {(emoji === "🤪" || emoji === "😄" || emoji === "🥳") && (
        <>
          <circle cx="18" cy="19" r="10.5" fill="#ffd60a" />
          {emoji === "🥳" && <polygon points="18,3 12,11 24,11" fill="#e5262e" />}
          <circle cx="14.5" cy="17.5" r="1.5" fill={INK} stroke="none" />
          <circle cx="21.5" cy="17.5" r="1.5" fill={INK} stroke="none" />
          <path d="M13.5 22 Q18 26 22.5 22" fill="none" />
        </>
      )}
    </svg>
  );
}
