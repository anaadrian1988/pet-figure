import Image from "next/image";
import NotoEmoji from "@/components/NotoEmoji";
import {
  Anchor, Armchair, Axe, Balloon, Basketball, Bell, BookOpen, BowArrow, Cake, CakeSlice,
  CandyCane, ChefHat, ClipboardPlus, Cloud, Coffee, CookingPot, Crown, Disc3, Egg, Fish, Flag,
  Flame, FlaskRound, Flower2, Gift, Glasses, Goal, Guitar, Headphones, Heart, House, KeyRound, Lasso,
  Mail, Medal, Microscope, Notebook, PartyPopper, Plane, Rabbit, Rocket, Search, Shell, Shield, Snowflake,
  Sparkles, Speaker, Star, Stethoscope, Sun, Sword, Swords, TreePine, Trophy, WandSparkles,
  Wind, Zap, type LucideIcon,
} from "lucide-react";
import type { PackExamples } from "@/lib/packExamples";
import type { AccessoryPack } from "@/lib/presets";
import "./Biscuit.css";
import "./CollectorCard.css";

// Stable numbers are independent of shelf order. The short copy describes the actual preset.
type Box = [
  number: number,
  colour: "purple" | "red" | "blue" | "green" | "gold",
  description: string,
  first: LucideIcon,
  second: LucideIcon,
];
export const boxes: Record<string, Box> = {
  superhero: [1, "blue", "A red cape, a lightning bolt and a city to save.", Zap, Medal],
  astronaut: [2, "blue", "A bubble helmet, a tiny rocket and a flag to plant.", Rocket, Flag],
  knight: [3, "green", "Shining armour, a plumed helmet and a trusty shield.", Sword, Shield],
  pirate: [4, "blue", "A captain’s coat, a cutlass and a chest of treasure.", Swords, Anchor],
  ninja: [5, "purple", "A red headband, a tiny sword and serious stealth.", Star, Sword],
  cowboy: [6, "gold", "A sheriff’s star, a lasso and a ten-gallon hat.", Lasso, Star],
  viking: [7, "green", "A horned helmet, a wooden shield and a little axe.", Axe, Shield],
  wizard: [8, "purple", "A starry robe, a glowing wand and a tiny spell book.", WandSparkles, BookOpen],
  fairy: [9, "purple", "Sparkly wings and a wand with a star on the tip.", Star, WandSparkles],
  "dragon-tamer": [10, "red", "Flying goggles and a baby dragon on your shoulder.", Flame, Egg],
  mermaid: [11, "blue", "A seashell crown, a teal tail and a golden trident.", Shell, Fish],
  chef: [12, "gold", "A tall white hat, a little pan and a fresh cupcake.", CookingPot, CakeSlice],
  firefighter: [13, "red", "A red helmet and a hose for putting out tiny fires.", Flame, Axe],
  doctor: [14, "green", "A white coat, a stethoscope and a first-aid kit.", ClipboardPlus, Stethoscope],
  detective: [15, "gold", "A trench coat, a notebook and an eye for clues.", Search, Notebook],
  scientist: [16, "green", "Goggles, a microscope and a bubbling test tube.", FlaskRound, Microscope],
  pilot: [17, "blue", "A captain’s cap, golden wings and a propeller plane.", Plane, Cloud],
  rockstar: [18, "purple", "A leather jacket, dark shades and an electric guitar.", Guitar, Speaker],
  dj: [19, "red", "Big headphones and a tiny set of decks.", Headphones, Disc3],
  footballer: [20, "green", "A red kit, a football and a trophy to take home.", Goal, Trophy],
  basketball: [21, "blue", "A blue jersey, a mini hoop and a shot at glory.", Basketball, Medal],
  skater: [22, "gold", "A backwards cap, knee pads and a skateboard.", Zap, Wind],
  santa: [23, "red", "A red suit and a sack full of wrapped presents.", Gift, TreePine],
  "santas-helper": [24, "green", "A pointy hat with a bell and a tiny wrapped gift.", Bell, Gift],
  reindeer: [25, "gold", "Antlers, golden bells and a shiny red nose.", CandyCane, Bell],
  "let-it-snow": [26, "blue", "A knitted jumper, a striped scarf and hot cocoa.", Snowflake, Coffee],
  witch: [27, "purple", "A purple cape, a witch’s hat and a carved pumpkin.", WandSparkles, Star],
  easter: [28, "green", "Bunny ears and a basket full of painted eggs.", Egg, Rabbit],
  birthday: [29, "red", "A party hat, balloons and a cake with one candle.", Cake, Balloon],
  "cake-boss": [30, "gold", "A slice of birthday cake and frosting on your nose.", ChefHat, CakeSlice],
  "balloon-ride": [31, "blue", "A golden crown and enough balloons to lift you up.", Balloon, Crown],
  "new-year": [32, "purple", "A gold top hat, a bow tie and a party popper.", PartyPopper, Sparkles],
  "welcome-home": [33, "green", "A smart bow tie, a tiny house and the key to it.", KeyRound, House],
  valentine: [34, "red", "A heart-print vest, red roses and chocolates.", Heart, Flower2],
  cupid: [35, "purple", "Little white wings and a heart-tipped arrow.", BowArrow, Heart],
  "sealed-with-a-lick": [36, "red", "A red bow tie, a single rose and a heart-shaped box.", Mail, Heart],
  "best-mum": [37, "green", "A pearl necklace, fresh tulips and a mug of tea.", Flower2, Coffee],
  "best-dad": [38, "blue", "A checked shirt and a little barbecue with tongs.", Sun, Flame],
  grandparent: [39, "gold", "A cosy cardigan, a tiny teapot and a comfy chair.", Glasses, Armchair],
};

/** The gallery and spotlight share one picture. Only show a source photo with its matching result. `eager` loads it before it is in sight. */
export default function CollectorCard({ pack, src, eager }: { pack: AccessoryPack; src?: string; eager?: boolean }) {
  if (src) {
    return (
      <Image
        key={src}
        src={src}
        alt=""
        width={896}
        height={1152}
        sizes="(max-width: 640px) 200px, 250px"
        loading={eager ? "eager" : "lazy"}
        draggable={false}
        className="collector-art"
      />
    );
  }
  const [number, , , First, Second] = boxes[pack.id];
  if (pack.id === "superhero") return <span className="collector-biscuit" aria-hidden />;

  return (
    <span className="collector-box" aria-hidden>
      <span className="collector-hanger" />
      <span>Unboxd &nbsp;/&nbsp; No. {String(number).padStart(2, "0")}</span>
      <span className="collector-title" style={{ fontSize: `${Math.min(14, 98 / pack.label.length)}cqw` }}>
        {pack.label}
      </span>
      <span className="collector-tray">
        <span className="collector-figure">
          <NotoEmoji emoji={pack.emoji} size={160} eager={eager} className="!size-[85%] object-contain" />
        </span>
        <span className="collector-props">
          <First />
          <Second />
        </span>
      </span>
      <span className="collector-series">Collector series</span>
    </span>
  );
}

/** Never pair an uploaded photo with artwork that was made from another photo. */
export function PackArtwork({ pack, example }: { pack: AccessoryPack; example: PackExamples[string] }) {
  return (
    <>
      {example?.photo ? (
        <div className="pack-photo">
          <Image key={example.photo} src={example.photo} alt="" width={160} height={160} draggable={false} />
        </div>
      ) : !example && pack.id === "superhero" ? (
        <div className="pack-photo"><div /></div>
      ) : null}
      <CollectorCard pack={pack} src={example?.box} />
    </>
  );
}
