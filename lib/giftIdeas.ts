import type { FontId, LayoutId } from "./giftDesign";
import type { ShapeId } from "./giftShapes";

/**
 * "Make it for me": a few words about someone become ready designs. An idea is only a recipe; components/gifts/design/idea.ts
 * makes it with the same parts as the editor, so everything in it can still be changed.
 *
 * PLACEHOLDER for the AI: the words are looked up in this list, which is free and sends nothing. When the owner has approved
 * the cost, `ideasFor` is the one function to replace, by a request that goes through lib/guard and answers with recipes.
 */
export type Idea = {
  cut?: ShapeId;
  text?: string;
  /** A smaller line, for the name beside other words. */
  second?: string;
  font: FontId;
  arch?: boolean;
  /** The main colour, and the one behind everything, where the gift can have one. */
  colour: string;
  back?: string;
  stickers: readonly ShapeId[];
  layout?: LayoutId;
  outline?: boolean;
};

type Subject = { words: RegExp; says: string; stickers: readonly ShapeId[]; colour: string; back: string };
const SUBJECTS: readonly Subject[] = [
  { words: /birthday|turn(s|ing|ed)? \d|\d+ years?|party/, says: "Happy birthday", stickers: ["crown", "sparkle", "star"], colour: "#e5262e", back: "#ffe98a" },
  { words: /christmas|xmas|santa/, says: "Merry Christmas", stickers: ["star", "sparkle", "heart"], colour: "#24573f", back: "#f7d4d1" },
  { words: /wedding|married|anniversary|together/, says: "Better together", stickers: ["heart", "sparkle", "flower"], colour: "#c2486a", back: "#fbe3e4" },
  { words: /\b(mum|mom|mommy|mummy|mother|mama)\b/, says: "Best mum ever", stickers: ["heart", "flower", "sparkle"], colour: "#c2486a", back: "#fbe3e4" },
  { words: /\b(dad|daddy|father|papa)\b/, says: "Best dad ever", stickers: ["star", "crown", "sparkle"], colour: "#22304f", back: "#cfe3f5" },
  { words: /grand|nan(a|ny)?\b|granny/, says: "Simply the best", stickers: ["heart", "flower", "star"], colour: "#7a5bb5", back: "#dcd0f7" },
  { words: /friend|bestie|buddy/, says: "Best friends", stickers: ["heart", "star", "sparkle"], colour: "#d8572a", back: "#ffe3c9" },
  { words: /tennis|ball|football|soccer|sport|run|gym|play/, says: "Always ready to play", stickers: ["ball", "star", "sparkle"], colour: "#2f7d4f", back: "#d8ecc2" },
  { words: /sleep|nap|lazy|sofa|couch|bed|pillow/, says: "Nap champion", stickers: ["cloud", "star", "sparkle"], colour: "#3b5b92", back: "#d5e6f8" },
  { words: /food|eat|snack|treat|hungry|cheese|pizza|cook/, says: "Snack inspector", stickers: ["bone", "heart", "star"], colour: "#d8572a", back: "#ffe3c9" },
  { words: /king|queen|boss|prince|royal|spoil|crown/, says: "The real boss", stickers: ["crown", "sparkle", "star"], colour: "#7a5bb5", back: "#ffe98a" },
  { words: /garden|flower|plant|nature|walk|forest|park/, says: "Happy outside", stickers: ["flower", "cloud", "sparkle"], colour: "#2f7d4f", back: "#d8ecc2" },
  { words: /coffee|tea|morning/, says: "Good morning, sunshine", stickers: ["star", "heart", "cloud"], colour: "#8a4b22", back: "#f5e2c8" },
  { words: /thank/, says: "Thank you", stickers: ["heart", "flower", "sparkle"], colour: "#c2486a", back: "#fbe3e4" },
  { words: /\b(cats?|kitt(y|en)s?)\b/, says: "Purrfect", stickers: ["fish", "paw", "heart"], colour: "#d8572a", back: "#ffe3c9" },
  { words: /\b(dogs?|pupp(y|ies)|pups?)\b/, says: "Best in show", stickers: ["paw", "bone", "ball"], colour: "#2563eb", back: "#d5e6f8" },
  { words: /love|heart|sweet|cute|adorable/, says: "So loved", stickers: ["heart", "sparkle", "flower"], colour: "#c2486a", back: "#fbe3e4" },
];
const ANYONE: Subject = { words: /./, says: "One of a kind", stickers: ["sparkle", "heart", "star"], colour: "#e5262e", back: "#ffe98a" };

/** What people wrote themselves is used as it is, when it is short enough to print. */
const OWN = 26;

export function ideasFor(words: string, name: string): readonly Idea[] {
  const text = words.trim().replace(/\s+/g, " ");
  const low = text.toLowerCase();
  const found = SUBJECTS.filter(({ words }) => words.test(low));
  const [first = ANYONE, second = first] = found;
  const own = text.length > 1 && text.length <= OWN ? text[0].toUpperCase() + text.slice(1) : "";
  const says = own || first.says;
  const other = found.length || !own ? (own ? first.says : second === first ? ANYONE.says : second.says) : first.says;
  const stickers = [...new Set([...first.stickers.slice(0, 2), ...second.stickers, ...first.stickers])];
  return [
    { cut: "circle", text: says, second: name, font: "toy", arch: true, colour: first.colour, back: first.back, stickers: stickers.slice(0, 2), outline: true },
    { cut: "heart", text: name || other, second: name && other, font: "hand", colour: second.colour, stickers: [stickers[0]], outline: true },
    { text: says, second: name, font: "classic", colour: "#141414", back: second === first ? "#fff6e0" : second.back, stickers: stickers.slice(0, 3) },
    { cut: "arch", text: name || says, font: "toy", colour: first.colour, stickers: stickers.slice(0, 2), outline: true },
    { cut: "flower", text: other, second: name, font: "clean", colour: first.colour, back: first.back, stickers: [stickers[0], stickers[0]] },
    { text: name || says, font: "toy", colour: first.colour, back: first.back, stickers: [], layout: "pattern" },
  ];
}
