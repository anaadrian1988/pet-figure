const INK = "#141414";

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
