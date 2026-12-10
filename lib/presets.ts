export type PackCategory = "heroes" | "fantasy" | "jobs" | "music-sports" | "holidays" | "celebrations" | "love" | "in-memory";

export const CATEGORIES: { id: PackCategory; label: string }[] = [
  { id: "heroes", label: "Heroes" },
  { id: "fantasy", label: "Fantasy" },
  { id: "jobs", label: "Jobs" },
  { id: "music-sports", label: "Music & Sport" },
  { id: "holidays", label: "Holidays" },
  { id: "celebrations", label: "Celebrations" },
  { id: "love", label: "Love" },
  { id: "in-memory", label: "In memory" },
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
  /** Describes the outfit and accessories added to the figure (person or pet). */
  prompt: string;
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
    prompt: "wearing a flowing red superhero cape and a small eye mask, with a lightning-bolt chest emblem",
  },
  {
    id: "astronaut",
    label: "Astronaut",
    emoji: "🚀",
    category: "heroes",
    tagline: "Space Explorer",
    scene: "outer space with planets, stars and a distant moon",
    prompt: "wearing a white astronaut suit with a clear bubble helmet, holding a tiny flag, with a mini rocket accessory beside it",
  },
  {
    id: "knight",
    label: "Knight",
    emoji: "🛡️",
    category: "heroes",
    tagline: "Royal Guard",
    scene: "a medieval castle with stone towers and colourful banners",
    prompt: "wearing shiny silver knight armour with a red plume helmet, holding a small sword and a crest shield",
  },
  {
    id: "pirate",
    label: "Pirate",
    emoji: "🏴‍☠️",
    category: "heroes",
    tagline: "Captain of the Seas",
    scene: "a tropical sea with a pirate ship and a treasure island",
    prompt: "wearing a pirate captain's coat and tricorn hat with an eye patch, holding a tiny cutlass, with a mini treasure chest beside it",
  },
  {
    id: "ninja",
    label: "Ninja",
    emoji: "🥷",
    category: "heroes",
    tagline: "Shadow Warrior",
    scene: "a moonlit Japanese temple roof with cherry blossoms",
    prompt: "wearing a black ninja outfit with a red headband, holding tiny throwing stars, with a mini katana on its back",
  },
  {
    id: "cowboy",
    label: "Cowboy",
    emoji: "🤠",
    category: "heroes",
    tagline: "Wild West Sheriff",
    scene: "a desert canyon at sunset with cacti",
    prompt: "wearing a brown cowboy hat, a leather vest with a gold sheriff star and a red bandana, holding a tiny lasso",
  },
  {
    id: "viking",
    label: "Viking",
    emoji: "🪓",
    category: "heroes",
    tagline: "Norse Legend",
    scene: "a snowy fjord with a longship and mountains",
    prompt: "wearing a horned viking helmet and a fur cloak, holding a small round wooden shield and a tiny axe",
  },

  // Fantasy
  {
    id: "wizard",
    label: "Wizard",
    emoji: "🧙",
    category: "fantasy",
    tagline: "Magic Master",
    scene: "a magical castle library with floating candles and starry skies",
    prompt: "wearing a starry purple wizard robe and pointed hat, holding a glowing wand, with a tiny spell book accessory",
  },
  {
    id: "fairy",
    label: "Fairy",
    emoji: "🧚",
    category: "fantasy",
    tagline: "Enchanted Forest",
    scene: "an enchanted forest glade with glowing mushrooms and flowers",
    prompt: "wearing sparkly translucent fairy wings and a flower crown, holding a tiny star-tipped wand",
  },
  {
    id: "dragon-tamer",
    label: "Dragon",
    emoji: "🐉",
    category: "fantasy",
    tagline: "Dragon Rider",
    scene: "dragon mountains with misty cliffs and a sunset sky",
    prompt: "wearing adventurer leather armour and goggles, with a small friendly green baby dragon perched on its shoulder",
  },
  {
    id: "mermaid",
    label: "Mermaid",
    emoji: "🧜",
    category: "fantasy",
    tagline: "Ocean Royalty",
    scene: "an underwater coral reef with bubbles and tropical fish",
    prompt: "with a shimmering teal mermaid tail and a seashell crown, holding a tiny golden trident",
  },

  // Jobs
  {
    id: "chef",
    label: "Chef",
    emoji: "👨‍🍳",
    category: "jobs",
    tagline: "Master Chef",
    scene: "a bright restaurant kitchen with copper pans",
    prompt: "wearing a white chef's coat and tall chef hat, holding a tiny whisk, with a mini frying pan and cupcake accessories",
  },
  {
    id: "firefighter",
    label: "Firefighter",
    emoji: "🧑‍🚒",
    category: "jobs",
    tagline: "Rescue Hero",
    scene: "a red fire station with a fire truck",
    prompt: "wearing a yellow firefighter jacket and red helmet, holding a small fire hose, with a mini fire extinguisher beside it",
  },
  {
    id: "doctor",
    label: "Doctor",
    emoji: "🩺",
    category: "jobs",
    tagline: "Dr. On Call",
    scene: "a bright, friendly hospital corridor",
    prompt: "wearing a white doctor's coat with a stethoscope around its neck, holding a tiny clipboard, with a mini first-aid kit",
  },
  {
    id: "detective",
    label: "Detective",
    emoji: "🕵️",
    category: "jobs",
    tagline: "Case Closed",
    scene: "a foggy old London street with gas lamps",
    prompt: "wearing a tan trench coat and deerstalker hat, holding a magnifying glass, with a tiny notebook",
  },
  {
    id: "scientist",
    label: "Scientist",
    emoji: "🧪",
    category: "jobs",
    tagline: "Genius Lab",
    scene: "a colourful laboratory with bubbling flasks",
    prompt: "wearing a white lab coat and safety goggles, holding a bubbling test tube, with a mini microscope beside it",
  },
  {
    id: "pilot",
    label: "Pilot",
    emoji: "✈️",
    category: "jobs",
    tagline: "Sky Captain",
    scene: "a blue sky with clouds and an airfield runway",
    prompt: "wearing a navy pilot uniform with gold wings badge and a captain's cap, with a mini propeller plane beside it",
  },

  // Music & Sports
  {
    id: "rockstar",
    label: "Rock Star",
    emoji: "🎸",
    category: "music-sports",
    tagline: "World Tour",
    scene: "a concert stage with spotlights and a cheering crowd",
    prompt: "wearing a black leather jacket and sunglasses, holding a tiny electric guitar, with a mini amplifier accessory",
  },
  {
    id: "dj",
    label: "DJ",
    emoji: "🎧",
    category: "music-sports",
    tagline: "Party Mode",
    scene: "a neon nightclub with colourful lights",
    prompt: "wearing big headphones and a colourful bomber jacket, with a mini DJ turntable deck in front of it",
  },
  {
    id: "footballer",
    label: "Footballer",
    emoji: "⚽",
    category: "music-sports",
    tagline: "Match Day",
    scene: "a football stadium with a green pitch and floodlights",
    prompt: "wearing a plain red football jersey and shorts with shin guards, with a mini football at its feet and a tiny trophy",
  },
  {
    id: "basketball",
    label: "Basketball",
    emoji: "🏀",
    category: "music-sports",
    tagline: "Slam Dunk",
    scene: "an indoor basketball court with a scoreboard",
    prompt: "wearing a plain blue basketball jersey and a sweatband, holding a mini basketball, with a tiny hoop beside it",
  },
  {
    id: "skater",
    label: "Skater",
    emoji: "🛹",
    category: "music-sports",
    tagline: "Street Style",
    scene: "a sunny skate park with graffiti walls",
    prompt: "wearing a backwards cap, a hoodie and knee pads, standing on a tiny colourful skateboard",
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
    prompt: "wearing a red Santa suit and hat with white fur trim, with a mini sack of wrapped presents beside it",
  },
  {
    id: "santas-helper",
    label: "Elf",
    emoji: "🧝",
    category: "holidays",
    occasion: "christmas",
    tagline: "Santa's Helper",
    scene: "Santa's cosy workshop with shelves of toys and twinkling lights",
    prompt: "wearing a green and red elf outfit with a pointy hat and a bell, holding a tiny wrapped gift",
  },
  {
    id: "reindeer",
    label: "Reindeer",
    emoji: "🦌",
    category: "holidays",
    occasion: "christmas",
    tagline: "Reindeer Games",
    scene: "a snowy night sky with a full moon and twinkling stars over snowy rooftops",
    prompt: "wearing soft reindeer antlers, a shiny red nose and a red collar with golden jingle bells",
  },
  {
    id: "let-it-snow",
    label: "Let It Snow",
    emoji: "☃️",
    category: "holidays",
    occasion: "christmas",
    tagline: "Let It Snow",
    scene: "a cosy cabin window with falling snow, a fireplace and a decorated tree",
    prompt: "wearing a chunky knitted Christmas jumper and a striped scarf, holding a tiny mug of hot cocoa with marshmallows",
  },
  {
    id: "witch",
    label: "Halloween",
    emoji: "🎃",
    category: "holidays",
    tagline: "Spooky Season",
    scene: "a spooky Halloween night with a full moon and pumpkins",
    prompt: "wearing a black witch hat and a purple cape, riding a tiny broomstick, with a mini carved pumpkin beside it",
  },
  {
    id: "easter",
    label: "Easter",
    emoji: "🐣",
    category: "holidays",
    tagline: "Spring Edition",
    scene: "a sunny spring meadow with tulips and colourful painted eggs",
    prompt: "wearing soft bunny ears and a pastel spring scarf, holding a tiny wicker basket of painted Easter eggs",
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
    prompt: "wearing a striped party hat and a colourful bow, holding a tiny birthday cake with one lit candle, with mini balloons beside it",
  },
  {
    id: "cake-boss",
    label: "Cake Boss",
    emoji: "🍰",
    category: "celebrations",
    occasion: "birthday",
    tagline: "Cake Boss",
    scene: "a bright birthday party table with cupcakes, presents and confetti",
    prompt: "wearing a tiny chef-style party hat, with a dab of frosting on its nose, standing next to a giant slice of birthday cake with lit candles",
  },
  {
    id: "balloon-ride",
    label: "Balloons",
    emoji: "🎈",
    category: "celebrations",
    occasion: "birthday",
    tagline: "Up Up & Away",
    scene: "a sunny sky with fluffy clouds and colourful party balloons",
    prompt: "wearing a small golden party crown, holding a big bundle of colourful balloons and floating just above the ground",
  },
  {
    id: "new-year",
    label: "New Year",
    emoji: "🎆",
    category: "celebrations",
    tagline: "Party Time",
    scene: "a city night sky full of bright fireworks and falling confetti",
    prompt: "wearing a sparkly gold top hat and a shiny bow tie, holding a tiny party popper, with mini gold balloons beside it",
  },
  {
    id: "welcome-home",
    label: "New Home",
    emoji: "🏡",
    category: "celebrations",
    occasion: "adoption-day",
    tagline: "Welcome Home",
    scene: "a cheerful front porch with potted flowers and bunting",
    prompt: "wearing a smart little bow tie, holding a tiny house key, with a mini cosy house beside it",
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
    prompt: "wearing a red bow tie and a heart-print vest, holding a tiny bouquet of red roses, with a mini heart-shaped box of chocolates beside it",
  },
  {
    id: "cupid",
    label: "Cupid",
    emoji: "🏹",
    category: "love",
    occasion: "valentines",
    tagline: "Cupid's Arrow",
    scene: "a soft pink sky with fluffy clouds and floating hearts",
    prompt: "wearing tiny white feathered wings, holding a small golden bow with a heart-tipped arrow",
  },
  {
    id: "sealed-with-a-lick",
    label: "Love Letter",
    emoji: "🌹",
    category: "love",
    occasion: "valentines",
    tagline: "Sealed With a Lick",
    scene: "a romantic red and pink backdrop with rose petals and hearts",
    prompt: "wearing a red bow tie, holding a single red rose in its mouth, with a mini heart-shaped gift box beside it",
  },

  // In memory
  {
    id: "forever-loved",
    label: "Angel",
    emoji: "👼",
    category: "in-memory",
    occasion: "in-memory",
    tagline: "Forever Loved",
    scene: "a soft pastel sky at golden hour with gentle clouds and warm light",
    prompt: "with soft white feathered angel wings and a faint glowing golden halo, sitting peacefully on a fluffy white cloud",
  },
  {
    id: "rainbow-bridge",
    label: "Rainbow",
    emoji: "🌈",
    category: "in-memory",
    occasion: "in-memory",
    tagline: "Rainbow Bridge",
    scene: "a gentle pastel rainbow arching over soft clouds and a meadow of wildflowers",
    prompt: "sitting calmly on a soft pastel rainbow among small white clouds and wildflowers",
  },
  {
    id: "always-with-us",
    label: "Always",
    emoji: "🌼",
    category: "in-memory",
    occasion: "in-memory",
    tagline: "Always With Us",
    scene: "a peaceful sunny garden with soft flowers and warm light",
    prompt: "wearing a delicate crown of small daisies, with its favourite ball resting beside it",
  },
];

/** Shown as tiles in the form; the rest are in the "See all packs" picker. */
export const POPULAR_PACK_IDS = ["superhero", "astronaut", "wizard", "knight", "rockstar", "chef"];

export function getPreset(id: string): AccessoryPack | undefined {
  return PRESETS.find((p) => p.id === id);
}


export function buildPrompt(preset: AccessoryPack): string {
  return [
    "Turn the person or pet in this photo into a collectible plastic action figure displayed inside a retro toy blister package.",
    "Keep them clearly recognisable: for a pet, its exact breed, fur colours, markings and face; for a person, their face shape, skin tone, hairstyle, hair colour and glasses if any.",
    `The figure is ${preset.prompt}.`,
    "Glossy injection-moulded plastic look, visible joint articulation, studio product photography, soft shadows.",
    "The figure stands centred in a clear moulded plastic bubble on a bright illustrated cardboard backing card.",
    `The backing card behind the bubble shows an illustrated background of ${preset.scene}, matching the costume theme.`,
    "Leave the top fifth of the image as plain cardboard with no text, logos or lettering anywhere in the image.",
  ].join(" ");
}

