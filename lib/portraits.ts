/**
 * The Portrait themes (docs/unboxd-plan.md, "Portrait v1"). To add one, add it here: its page, its place in the
 * gallery and its window follow by themselves.
 *
 * PLACEHOLDERS: until the prompts are written, a picture is a colour (`tint`) with an emoji. `examples` are finished
 * pictures in public/portrait; give a theme some, and they take the placeholder's place.
 */
export type PortraitGroup = "dress-up" | "art" | "real-photo" | "fun";

/** One picture of a theme. A pack has several, a single picture has one. */
export type PortraitScene = { label: string; emoji: string; tint: string };

/** `photo` is the photo it was made from, shown beside it. */
type Subject = { label: string; photo: string };
type SingleExample = Subject & { pictures: readonly [string]; wide?: boolean };
type PackExample = Subject & { pictures: readonly [string, string, string, string]; wide?: never };
export type Setting = { wide: string; tall?: string; thumb?: string };

type Common = {
  /** Stable ID, also the address of its page. Never rename an existing one. */
  id: string;
  name: string;
  /** For the row under the big picture, when `name` does not fit there on one line. */
  short?: string;
  line: string;
  group: PortraitGroup;
  /** Who it suits, as the buyer reads it. */
  suits: string;
  /** A styled display wall in the picker only. The buyer’s wall stays in the real room. */
  setting?: Setting;
};

export type PortraitTheme = Common & (
  /** One picture in one large frame, of one pet or person, or of everyone together. */
  | { kind: "single"; scene: PortraitScene; examples?: readonly SingleExample[] }
  /** One pet or person in several scenes (at least four), hung together as wall tiles. */
  | { kind: "pack"; scenes: readonly PortraitScene[]; examples?: readonly PackExample[] }
);

const EVERYONE = "Pets, people, groups";
const PETS_AND_PEOPLE = "Pets, people";

const single = (id: string, name: string, line: string, group: PortraitGroup, emoji: string, tint: string, more: { suits?: string; setting?: Setting; examples?: readonly SingleExample[] } = {}): PortraitTheme =>
  ({ kind: "single", id, name, line, group, suits: EVERYONE, scene: { label: name, emoji, tint }, ...more });

const pack = (id: string, name: string, line: string, group: PortraitGroup, suits: string, scenes: readonly (readonly [label: string, emoji: string, tint: string])[], more: { short?: string; setting?: Setting; examples?: readonly PackExample[] } = {}): PortraitTheme =>
  ({ kind: "pack", id, name, ...more, line, group, suits, scenes: scenes.map(([label, emoji, tint]) => ({ label, emoji, tint })) });

export const PORTRAITS: readonly PortraitTheme[] = [
  single("royal-court", "Royal Court", "Velvet, ermine and a very serious face", "dress-up", "👑", "#8f3b3b", {
    examples: [
      { pictures: ["/portrait/royal-dog.webp"], label: "A dog", photo: "/portrait/photo-dog.webp" },
      { pictures: ["/portrait/royal-cat.webp"], label: "A cat", photo: "/portrait/photo-cat.webp" },
      { pictures: ["/portrait/royal-person.webp"], label: "A person", photo: "/portrait/photo-person.webp" },
      { pictures: ["/portrait/royal-group.webp"], label: "All together", photo: "/portrait/photo-group.webp", wide: true },
    ],
  }),
  pack("palace-life", "Palace Life", "A normal day for the king", "dress-up", PETS_AND_PEOPLE, [
    ["Signing the law", "📜", "#c9a15a"], ["The banquet", "🍗", "#8f3b3b"], ["The balcony wave", "👑", "#7fa8d8"],
    ["A ride in the coach", "🐎", "#7c9a6b"], ["Knighting the ball", "🎾", "#5b4a7d"], ["The royal nap", "🛏️", "#b98a55"],
  ]),
  single("hero-squad", "Hero Squad", "Capes, masks and a city to save", "dress-up", "🦸", "#5b7fc9"),
  pack("time-machine", "Time Machine", "One face, six decades", "dress-up", PETS_AND_PEOPLE, [
    ["Wild West", "🤠", "#d9a45f"], ["Jazz club", "🎷", "#6b4a3a"], ["Rock and roll", "🎸", "#e5686a"],
    ["Flower power", "🌼", "#8fbf7a"], ["Disco", "🪩", "#a06bc9"], ["Arcade kid", "🕹️", "#3d6fd1"],
  ]),
  pack("big-heads", "Big Heads", "Tiny body, huge head, six hobbies", "dress-up", "People", [
    ["Chef", "🍳", "#ffd873"], ["Striker", "⚽", "#9fd6b0"], ["Guitar hero", "🎸", "#f9bfb6"],
    ["Gardener", "🌻", "#bfe3ff"], ["Angler", "🎣", "#8ec5d6"], ["Cyclist", "🚲", "#dcd0f7"],
  ]),

  single("daydream", "Daydream", "Their outline, filled with the place they dream of", "art", "🌅", "#f6b78c"),
  single("toon-town", "Toon Town", "Ready for their own animated film", "art", "🎬", "#7cc7d8"),
  single("one-line", "One Line", "Drawn in one line", "art", "✏️", "#efe9dc"),
  single("paper-world", "Paper World", "Layers of cut paper", "art", "✂️", "#a9d3c5"),
  pack("the-gallery", "The Gallery", "Six famous ways to paint them", "art", PETS_AND_PEOPLE, [
    ["Watercolour", "💧", "#cfe6f3"], ["Oil", "🖼️", "#7a5a3a"], ["Pencil", "✏️", "#e9e6df"],
    ["Pop art", "💥", "#ffd60a"], ["Stained glass", "🪟", "#5fa8a0"], ["Mosaic", "🔷", "#4f7fc0"],
  ]),
  pack("grand-tour", "Grand Tour", "Six vintage travel posters", "art", PETS_AND_PEOPLE, [
    ["Paris", "🗼", "#f2b8a0"], ["Rome", "🏛️", "#f0c56b"], ["New York", "🗽", "#8fb8d8"],
    ["Tokyo", "🌸", "#f7bfd0"], ["The Alps", "🏔️", "#a9d0e6"], ["Greek islands", "⛵", "#5aa9dd"],
  ]),
  pack("cover-star", "Cover Star", "Famous in six formats", "art", PETS_AND_PEOPLE, [
    ["Cereal box", "🥣", "#ff9d3c"], ["Comic book", "💬", "#ffd60a"], ["Film poster", "🎬", "#30395c"],
    ["Magazine", "📸", "#f29bb5"], ["Arcade game", "👾", "#3b2e6e"], ["Record sleeve", "💿", "#5bb8a8"],
  ]),

  single("colour-pop", "Colour Pop", "The real photo on a bold colour, with the name", "real-photo", "🎨", "#f5b83d"),
  single("after-dark", "After Dark", "The real photo in dramatic black and white", "real-photo", "🌙", "#4a4a4a"),
  single("side-by-side", "Side by Side", "You and your best friend, close up", "real-photo", "🤝", "#e0b48f", { suits: "A person and a pet" }),
  pack("nose-to-tail", "Nose to Tail", "Real close-ups in black and white", "real-photo", "Pets", [
    ["Nose", "👃", "#6a6a6a"], ["Eyes", "👀", "#4a4a4a"], ["Paws", "🐾", "#9a9a9a"], ["Tail", "🐕", "#7d7d7d"],
  ]),

  single("most-wanted", "Most Wanted", "Wanted for stealing one whole sausage", "fun", "🌭", "#d9b98a"),
  pack("splash-day", "Splash Day", "Bath time gets out of hand", "fun", "Pets", [
    ["Bubble beard", "🫧", "#bfe3ff"], ["Duck fleet", "🦆", "#ffe28a"], ["Snorkel check", "🤿", "#7cc7d8"],
    ["Singing in the shower", "🎤", "#f9bfb6"], ["Caped in a towel", "🦸", "#c6ebd4"], ["Hairdryer storm", "💨", "#dcd0f7"],
  ]),
  pack("lazy-sunday", "Lazy Sunday", "Busy doing nothing", "fun", "Pets", [
    ["Pancakes", "🥞", "#ffd9a0"], ["Still in bed", "😴", "#c9d4f2"], ["Film night", "🍿", "#d86a5c"],
    ["Crossword", "📝", "#e9dfc8"], ["Yoga, briefly", "🧘", "#bfe0c8"], ["Sofa inspection", "🛋️", "#e0a878"],
  ]),
  pack("employee-of-the-month", "Employee of the Month", "Six jobs, no training", "fun", PETS_AND_PEOPLE, [
    ["Head of Security", "🔦", "#5a6b86"], ["Chief Nap Officer", "💤", "#b9c8ee"], ["Treat tester", "🦴", "#f3cf8f"],
    ["Post inspector", "📦", "#d3a677"], ["Head chef", "👨‍🍳", "#c6ebd4"], ["Boss on a call", "📞", "#f9bfb6"],
  ], { short: "Employee" }),
  pack("official-papers", "Official Papers", "Finally, some proper ID", "fun", PETS_AND_PEOPLE, [
    ["Passport", "🛂", "#b0606c"], ["Driving licence", "🚗", "#9fc6e8"], ["Diploma in naps", "🎓", "#f0e2bd"], ["Library card", "📚", "#a9cfa5"],
  ]),
  pack("snow-day", "Snow Day", "The first snow of the year", "fun", PETS_AND_PEOPLE, [
    ["Knitted jumper", "🧶", "#c9545a"], ["Snowman helper", "⛄", "#a9d0ee"], ["Sledge captain", "🛷", "#7fb2d8"],
    ["Hot chocolate", "☕", "#c99a70"], ["Snow angel", "❄️", "#d6e6f4"], ["By the fire", "🔥", "#8a4a35"],
  ]),
];

const FEATURED = ["royal-court", "palace-life", "daydream", "splash-day", "colour-pop", "time-machine", "toon-town", "employee-of-the-month"];

export const getPortrait = (id: string) => PORTRAITS.find((theme) => theme.id === id);

export type PortraitShelf = { id: string; title: string; themes: readonly PortraitTheme[] };

/** Every theme, by kind. */
export const PORTRAIT_GROUPS: readonly PortraitShelf[] = ([["dress-up", "Dress up"], ["art", "Art"], ["real-photo", "Real photo"], ["fun", "Fun"]] as const)
  .map(([id, title]) => ({ id, title, themes: PORTRAITS.filter((theme) => theme.group === id) }));

/** The gallery's tabs, in display order. */
export const PORTRAIT_SHELVES: readonly PortraitShelf[] = [
  { id: "featured", title: "Featured", themes: FEATURED.map((id) => getPortrait(id)!) },
  ...PORTRAIT_GROUPS,
];

/** The pictures of a theme: one for a single picture, several for a pack. */
export const scenesOf = (theme: PortraitTheme) => (theme.kind === "pack" ? theme.scenes : [theme.scene]);
