/**
 * The themes visitors pick from, in two categories: Pets and Humans (see
 * docs/product-v1.md). One upload makes a set of scenes (or one statement piece); the visitor keeps
 * their favourites and only then picks what each goes on. Only themes with an `href` are live.
 * Like evertiles, a theme lives on one side only (royal is the one pair): Pets are situations for
 * the pet, Humans are a drawing style for everyone in the photo, pets included.
 */

export type Theme = {
  /** Stable ID. Never rename an existing one. */
  id: string;
  label: string;
  /** Short line under the name. */
  blurb: string;
  /** "set": several scenes from one photo; "statement": one piece. */
  kind: "set" | "statement";
  /** Placeholder art until real example results exist (one emoji per scene shown). */
  art: string[];
  /** Background of the card's art (a toy colour). */
  tint: string;
  href?: string;
};

export type ThemeCategory = {
  id: "pets" | "humans";
  label: string;
  emoji: string;
  blurb: string;
  themes: Theme[];
};

export const CATEGORIES: ThemeCategory[] = [
  {
    id: "pets",
    label: "Pets",
    emoji: "🐾",
    blurb: "Dogs, cats and every pet in between.",
    themes: [
      { id: "action-figure", label: "Action figure", blurb: "Boxed as a retro toy", kind: "statement", art: ["🧸"], tint: "bg-toy-blue", href: "/pets/action-figure" },
      { id: "bath-time", label: "Bath time", blurb: "Bubbles, towels & the morning paper", kind: "set", art: ["🛁", "🧼", "🪥", "📰"], tint: "bg-toy-sky" },
      { id: "holiday-cheer", label: "Holiday cheer", blurb: "Jumpers, lights and snow", kind: "set", art: ["🎄", "🎁", "⛄", "🧦"], tint: "bg-toy-peach" },
      { id: "your-majesty", label: "Your Majesty", blurb: "Crowned and painted in oils", kind: "statement", art: ["👑"], tint: "bg-toy-lavender" },
      { id: "pet-cartoon", label: "3D cartoon", blurb: "Star of an animated film", kind: "set", art: ["🎬", "🍿", "🎈", "🌈"], tint: "bg-toy-yellow" },
      { id: "superstar", label: "Superstar", blurb: "Shades on, street style, all glam", kind: "set", art: ["🕶️", "⭐", "📸", "💅"], tint: "bg-toy-mint" },
    ],
  },
  {
    id: "humans",
    label: "Humans",
    emoji: "👫",
    blurb: "Families, couples, friends. Pets welcome too.",
    themes: [
      { id: "royal-court", label: "Royal court", blurb: "Velvet, crowns and oils", kind: "set", art: ["👑", "🏰", "💎", "🐕"], tint: "bg-toy-lavender" },
      { id: "picture-book", label: "Picture book", blurb: "Drawn like a children's book", kind: "set", art: ["✏️", "🌳", "🏡", "🎨"], tint: "bg-toy-mint" },
      { id: "comic-heroes", label: "Comic heroes", blurb: "A superpower for everyone", kind: "set", art: ["💥", "🦸", "⚡", "🛡️"], tint: "bg-toy-peach" },
      { id: "bobbleheads", label: "Bobbleheads", blurb: "Big heads, tiny bodies", kind: "set", art: ["🤪", "😄", "🥳", "🐶"], tint: "bg-toy-yellow" },
    ],
  },
];
