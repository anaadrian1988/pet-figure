import { subjectPrompt, type Subject } from "@/lib/subject";

export type PackCategory = "heroes" | "fantasy" | "jobs" | "music-sports" | "holidays" | "celebrations" | "love" | "family";

export const CATEGORIES: { id: PackCategory; label: string }[] = [
  { id: "heroes", label: "Heroes" },
  { id: "fantasy", label: "Fantasy" },
  { id: "jobs", label: "Jobs" },
  { id: "music-sports", label: "Music & Sport" },
  { id: "holidays", label: "Holidays" },
  { id: "celebrations", label: "Celebrations" },
  { id: "love", label: "Love" },
  { id: "family", label: "Family" },
];

export type AccessoryPack = {
  /** Stable ID, stored with each figure. Never rename an existing one. */
  id: string;
  label: string;
  emoji: string;
  category: PackCategory;
  /** Shown in the starburst on the card. */
  tagline: string;
  /** Themed backdrop on the backing card behind the figure (details still vary per figure). */
  scene: string;
  /** What the figure wears. Describe only the costume, never a body: lib/subject.ts fits it to whoever is in the photo. */
  wears: string;
  /** Things the figure holds or has beside it (optional). No body parts here either. */
  props?: string;
  /** Occasion this pack is for (lib/occasions.ts id); it sets the card text, e.g. "BIRTHDAY EDITION". */
  occasion?: string;
};

export const PRESETS: AccessoryPack[] = [
  // Heroes & Adventure
  {
    id: "superhero",
    label: "Superhero",
    emoji: "🦸",
    category: "fantasy",
    tagline: "Super Hero Edition",
    scene: "a comic-book city skyline at sunset with bold rooftops",
    wears: "a flowing red superhero cape and a lightning-bolt chest emblem",
  },
  {
    id: "astronaut",
    label: "Astronaut",
    emoji: "🚀",
    category: "heroes",
    tagline: "Space Explorer",
    scene: "outer space with planets, stars and a distant moon",
    wears: "a white astronaut suit and a clear bubble helmet",
    props: "a tiny flag and a mini rocket",
  },
  {
    id: "knight",
    label: "Knight",
    emoji: "🛡️",
    category: "heroes",
    tagline: "Royal Guard",
    scene: "a medieval castle with stone towers and colourful banners",
    wears: "shiny silver knight armour and a helmet with a red plume",
    props: "a small sword and a crest shield",
  },
  {
    id: "pirate",
    label: "Pirate",
    emoji: "🏴‍☠️",
    category: "heroes",
    tagline: "Captain of the Seas",
    scene: "a tropical sea with a pirate ship and a treasure island",
    wears: "a pirate captain's coat and a tricorn hat",
    props: "a tiny cutlass and a mini treasure chest",
  },
  {
    id: "ninja",
    label: "Ninja",
    emoji: "🥷",
    category: "heroes",
    tagline: "Shadow Warrior",
    scene: "a moonlit Japanese temple roof with cherry blossoms",
    wears: "a black ninja outfit with the face uncovered, a red headband and a mini katana strapped across the back",
    props: "tiny throwing stars",
  },
  {
    id: "cowboy",
    label: "Cowboy",
    emoji: "🤠",
    category: "heroes",
    tagline: "Wild West Sheriff",
    scene: "a desert canyon at sunset with cacti",
    wears: "a brown cowboy hat, a leather vest with a gold sheriff star and a red bandana",
    props: "a tiny lasso",
  },
  {
    id: "viking",
    label: "Viking",
    emoji: "🪓",
    category: "heroes",
    tagline: "Norse Legend",
    scene: "a snowy fjord with a longship and mountains",
    wears: "a horned viking helmet and a fur cloak",
    props: "a small round wooden shield and a tiny axe",
  },

  // Fantasy
  {
    id: "wizard",
    label: "Wizard",
    emoji: "🧙",
    category: "fantasy",
    tagline: "Magic Master",
    scene: "a magical castle library with floating candles and starry skies",
    wears: "a starry purple wizard robe and a pointed hat",
    props: "a glowing wand and a tiny spell book",
  },
  {
    id: "fairy",
    label: "Fairy",
    emoji: "🧚",
    category: "fantasy",
    tagline: "Enchanted Forest",
    scene: "an enchanted forest glade with glowing mushrooms and flowers",
    wears: "sparkly translucent fairy wings and a flower crown",
    props: "a tiny star-tipped wand",
  },
  {
    id: "dragon-tamer",
    label: "Dragon Rider",
    emoji: "🐉",
    category: "fantasy",
    tagline: "Dragon Rider",
    scene: "dragon mountains with misty cliffs and a sunset sky",
    wears: "adventurer leather armour and goggles",
    props: "a small friendly green baby dragon perched on the figure",
  },
  {
    id: "mermaid",
    label: "Mermaid",
    emoji: "🧜",
    category: "fantasy",
    tagline: "Ocean Royalty",
    scene: "an underwater coral reef with bubbles and tropical fish",
    wears: "a shimmering teal mermaid tail in place of the lower body and a seashell crown",
    props: "a tiny golden trident",
  },

  // Jobs
  {
    id: "chef",
    label: "Chef",
    emoji: "👨‍🍳",
    category: "jobs",
    tagline: "Master Chef",
    scene: "a bright restaurant kitchen with copper pans",
    wears: "a white chef's coat and a tall chef hat",
    props: "a tiny whisk, a mini frying pan and a cupcake",
  },
  {
    id: "firefighter",
    label: "Firefighter",
    emoji: "🧑‍🚒",
    category: "jobs",
    tagline: "Rescue Hero",
    scene: "a red fire station with a fire truck",
    wears: "a yellow firefighter jacket and a red helmet",
    props: "a small fire hose and a mini fire extinguisher",
  },
  {
    id: "doctor",
    label: "Doctor",
    emoji: "🩺",
    category: "jobs",
    tagline: "Dr. On Call",
    scene: "a bright, friendly hospital corridor",
    wears: "a white doctor's coat and a stethoscope around the neck",
    props: "a tiny clipboard and a mini first-aid kit",
  },
  {
    id: "detective",
    label: "Detective",
    emoji: "🕵️",
    category: "jobs",
    tagline: "Case Closed",
    scene: "a foggy old London street with gas lamps",
    wears: "a tan trench coat and a deerstalker hat",
    props: "a magnifying glass and a tiny notebook",
  },
  {
    id: "scientist",
    label: "Scientist",
    emoji: "🧪",
    category: "jobs",
    tagline: "Genius Lab",
    scene: "a colourful laboratory with bubbling flasks",
    wears: "a white lab coat and safety goggles",
    props: "a bubbling test tube and a mini microscope",
  },
  {
    id: "pilot",
    label: "Pilot",
    emoji: "✈️",
    category: "jobs",
    tagline: "Sky Captain",
    scene: "a blue sky with clouds and an airfield runway",
    wears: "a navy pilot uniform with a gold wings badge and a captain's cap",
    props: "a mini propeller plane",
  },

  // Music & Sports
  {
    id: "rockstar",
    label: "Rock Star",
    emoji: "🎸",
    category: "music-sports",
    tagline: "World Tour",
    scene: "a concert stage with spotlights and a cheering crowd",
    wears: "a black leather jacket and sunglasses",
    props: "a tiny electric guitar and a mini amplifier",
  },
  {
    id: "dj",
    label: "DJ",
    emoji: "🎧",
    category: "music-sports",
    tagline: "Party Mode",
    scene: "a neon nightclub with colourful lights",
    wears: "big headphones and a colourful bomber jacket",
    props: "a mini DJ turntable deck",
  },
  {
    id: "footballer",
    label: "Footballer",
    emoji: "⚽",
    category: "music-sports",
    tagline: "Match Day",
    scene: "a football stadium with a green pitch and floodlights",
    wears: "a plain red football jersey, shorts and shin guards",
    props: "a mini football and a tiny trophy",
  },
  {
    id: "basketball",
    label: "Basketball",
    emoji: "🏀",
    category: "music-sports",
    tagline: "Slam Dunk",
    scene: "an indoor basketball court with a scoreboard",
    wears: "a plain blue basketball jersey and a sweatband",
    props: "a mini basketball and a tiny hoop",
  },
  {
    id: "skater",
    label: "Skater",
    emoji: "🛹",
    category: "music-sports",
    tagline: "Street Style",
    scene: "a sunny skate park with graffiti walls",
    wears: "a backwards cap, a hoodie and knee pads",
    props: "a tiny colourful skateboard under the figure",
  },

  // Holidays
  {
    id: "santa",
    label: "Santa",
    emoji: "🎅",
    category: "holidays",
    occasion: "christmas",
    tagline: "Holiday Edition",
    scene: "a snowy winter village with a decorated Christmas tree",
    wears: "a red Santa suit and hat with white fur trim",
    props: "a mini sack of wrapped presents",
  },
  {
    id: "santas-helper",
    label: "Elf",
    emoji: "🧝",
    category: "holidays",
    occasion: "christmas",
    tagline: "Santa's Helper",
    scene: "Santa's cosy workshop with shelves of toys and twinkling lights",
    wears: "a green and red elf outfit and a pointy hat with a bell",
    props: "a tiny wrapped gift",
  },
  {
    id: "reindeer",
    label: "Reindeer",
    emoji: "🦌",
    category: "holidays",
    occasion: "christmas",
    tagline: "Reindeer Games",
    scene: "a snowy night sky with a full moon and twinkling stars over snowy rooftops",
    wears: "soft reindeer antlers, a shiny red nose and a red scarf with golden jingle bells",
  },
  {
    id: "let-it-snow",
    label: "Let It Snow",
    emoji: "☃️",
    category: "holidays",
    occasion: "christmas",
    tagline: "Let It Snow",
    scene: "a cosy cabin window with falling snow, a fireplace and a decorated tree",
    wears: "a chunky knitted Christmas jumper and a striped scarf",
    props: "a tiny mug of hot cocoa with marshmallows",
  },
  {
    id: "witch",
    label: "Halloween",
    emoji: "🎃",
    category: "holidays",
    tagline: "Spooky Season",
    scene: "a spooky Halloween night with a full moon and pumpkins",
    wears: "a black witch hat and a purple cape",
    props: "a tiny broomstick and a mini carved pumpkin",
  },
  {
    id: "easter",
    label: "Easter",
    emoji: "🐣",
    category: "holidays",
    tagline: "Spring Edition",
    scene: "a sunny spring meadow with tulips and colourful painted eggs",
    wears: "soft bunny ears and a pastel spring scarf",
    props: "a tiny wicker basket of painted Easter eggs",
  },

  // Celebrations
  {
    id: "birthday",
    label: "Birthday",
    emoji: "🎂",
    category: "celebrations",
    occasion: "birthday",
    tagline: "Party Animal",
    scene: "a festive party room with balloons, streamers and confetti",
    wears: "a striped party hat and a colourful bow",
    props: "a tiny birthday cake with one lit candle and mini balloons",
  },
  {
    id: "cake-boss",
    label: "Cake Boss",
    emoji: "🍰",
    category: "celebrations",
    occasion: "birthday",
    tagline: "Cake Boss",
    scene: "a bright birthday party table with cupcakes, presents and confetti",
    wears: "a tiny chef-style party hat and a dab of frosting on the nose",
    props: "a giant slice of birthday cake with lit candles",
  },
  {
    id: "balloon-ride",
    label: "Balloons",
    emoji: "🎈",
    category: "celebrations",
    occasion: "birthday",
    tagline: "Up Up & Away",
    scene: "a sunny sky with fluffy clouds and colourful party balloons",
    wears: "a small golden party crown",
    props: "a big bundle of colourful balloons lifting the figure just above the ground",
  },
  {
    id: "new-year",
    label: "New Year",
    emoji: "🎆",
    category: "celebrations",
    tagline: "Party Time",
    scene: "a city night sky full of bright fireworks and falling confetti",
    wears: "a sparkly gold top hat and a shiny bow tie",
    props: "a tiny party popper and mini gold balloons",
  },
  {
    id: "welcome-home",
    label: "New Home",
    emoji: "🏡",
    category: "celebrations",
    occasion: "new-home",
    tagline: "Welcome Home",
    scene: "a cheerful front porch with potted flowers and bunting",
    wears: "a smart little bow tie",
    props: "a tiny house key and a mini cosy house",
  },

  // Love
  {
    id: "valentine",
    label: "Valentine's",
    emoji: "💘",
    category: "love",
    occasion: "valentines",
    tagline: "Love Edition",
    scene: "a dreamy pink sky with floating hearts and rose petals",
    wears: "a red bow tie and a heart-print vest",
    props: "a tiny bouquet of red roses and a mini heart-shaped box of chocolates",
  },
  {
    id: "cupid",
    label: "Cupid",
    emoji: "🏹",
    category: "love",
    occasion: "valentines",
    tagline: "Cupid's Arrow",
    scene: "a soft pink sky with fluffy clouds and floating hearts",
    wears: "tiny white feathered wings",
    props: "a small golden bow with a heart-tipped arrow",
  },
  {
    id: "sealed-with-a-lick",
    label: "Love Letter",
    emoji: "🌹",
    category: "love",
    occasion: "valentines",
    tagline: "Sealed With a Kiss",
    scene: "a romantic red and pink backdrop with rose petals and hearts",
    wears: "a red bow tie",
    props: "a single red rose and a mini heart-shaped gift box",
  },

  // Family
  {
    id: "best-mum",
    label: "Best Mum",
    emoji: "💐",
    category: "family",
    occasion: "mothers-day",
    tagline: "World's Best Mum",
    scene: "a bright spring garden with tulips and a little table set for tea",
    wears: "a pastel cardigan and a pearl necklace",
    props: "a small bouquet of tulips and a mini mug of tea",
  },
  {
    id: "best-dad",
    label: "Best Dad",
    emoji: "👔",
    category: "family",
    occasion: "fathers-day",
    tagline: "World's Best Dad",
    scene: "a sunny back garden with a barbecue and colourful bunting",
    wears: "a checked shirt and a striped tie",
    props: "tiny barbecue tongs and a mini grill",
  },
  {
    id: "grandparent",
    label: "Grandparent",
    emoji: "🧓",
    category: "family",
    tagline: "Best Grandparent",
    scene: "a cosy living room with a fireplace, a rug and a bookshelf",
    wears: "a cosy knitted cardigan and reading glasses on a cord around the neck",
    props: "a tiny teapot and a mini armchair",
  },
];

/** Most packs a tab may hold: two rows of three, so every tab is the same height and the button
 * below the packs never moves. Adding a 7th pack to a tab fails the build instead of shifting the form. */
export const MAX_PACKS_PER_TAB = 6;
for (const c of CATEGORIES) {
  const n = PRESETS.filter((p) => p.category === c.id).length;
  if (n > MAX_PACKS_PER_TAB) throw new Error(`Pack tab "${c.label}" has ${n} packs; the most is ${MAX_PACKS_PER_TAB}.`);
}

/** Shown as tiles in the form; the rest are in the "See all packs" picker. */
export const POPULAR_PACK_IDS = ["superhero", "astronaut", "wizard", "knight", "rockstar", "chef"];

export function getPreset(id: string): AccessoryPack | undefined {
  return PRESETS.find((p) => p.id === id);
}

/** The name on a figure: the one the visitor typed, or the pack's own name when they left it empty. */
export function figureName(petName: string | null | undefined, presetId: string): string {
  return petName?.trim() || getPreset(presetId)?.label || "Action figure";
}


/** The figure prompt for one pack, shaped for whoever is in the photo (see lib/subject.ts). */
export function buildPrompt(preset: AccessoryPack, subject: Subject): string {
  const who = subjectPrompt(subject);
  return [
    `Turn the ${who.noun} in this photo into a collectible plastic action figure displayed inside a retro toy blister package.`,
    who.likeness,
    who.body,
    `Costume: ${preset.wears}.`,
    // Nothing may hide the face, or the figure stops looking like the photo.
    "Keep the face and eyes fully visible: helmets are open-faced or clear, and goggles or sunglasses are pushed up on the head.",
    preset.props ? `Props: ${preset.props}.` : "",
    "Glossy injection-moulded plastic look, visible joint articulation, studio product photography, soft shadows.",
    "The figure is centred in a clear moulded plastic bubble on a bright illustrated cardboard backing card.",
    `The backing card behind the bubble shows an illustrated background of ${preset.scene}, matching the costume theme.`,
    "Leave the top fifth of the image as plain cardboard with no text, logos or lettering anywhere in the image.",
  ]
    .filter(Boolean)
    .join(" ");
}
