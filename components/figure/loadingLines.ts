import type { Subject } from "@/lib/subject";

const packLines: Record<string, string> = {
  superhero: "The cape has its own wind machine.",
  astronaut: "We packed snacks for the moon.",
  knight: "One squeaky knee left to oil.",
  pirate: "The parrot wants a cut of the treasure.",
  ninja: "Hang on. Where did the ninja go?",
  cowboy: "That’s a lot of hat for one little box.",
  viking: "Both horns fit. Just.",
  wizard: "Teaching the wand to behave…",
  fairy: "There’s glitter in the printer again.",
  "dragon-tamer": "The dragon sneezed. New box, please.",
  mermaid: "We’re going to need a bigger shell.",
  chef: "The first pancake is for the chef.",
  firefighter: "Who turned the hose on?",
  doctor: "The box has a very healthy pulse.",
  detective: "The missing accessory was in the box.",
  scientist: "Was that supposed to bubble?",
  pilot: "The runway’s clear. Mind the shelf.",
  rockstar: "The neighbours can hear the soundcheck.",
  dj: "The turntable’s the size of a button.",
  footballer: "Practising the goal celebration…",
  basketball: "Nobody saw us lower the hoop.",
  skater: "That was definitely a kickflip.",
  santa: "We checked the list. Twice.",
  "santas-helper": "The elves have requested more biscuits.",
  reindeer: "Turning down the nose a touch…",
  "let-it-snow": "Room for one more marshmallow?",
  witch: "Looking for broom parking…",
  easter: "Now, where did we hide those eggs?",
  birthday: "Let’s keep the candles off the box.",
  "cake-boss": "We saved you the corner piece.",
  "balloon-ride": "Quick, grab the string!",
  "new-year": "We’re still finding last year’s confetti.",
  "welcome-home": "The spare key’s under the tiny mat.",
  valentine: "Picking the least prickly rose…",
  cupid: "Maybe stand a little to the left.",
  "sealed-with-a-lick": "That stamp’s going nowhere.",
  "best-mum": "The tea’s still hot.",
  "best-dad": "We packed a spare dad joke.",
  grandparent: "We saved you the comfiest chair.",
};

/** These captions are for the wait. Only the image load triggers the flip. */
export function loadingLines(packId: string, subject?: Subject) {
  const whiskers = subject === "cat" || subject === "dog" || subject === "bunny";
  return [
    packLines[packId] ?? "That’s quite a pose.",
    whiskers ? "Painting every whisker…" : subject === "bird" ? "One feather at a time…" : "Out comes our smallest paintbrush…",
    "This paintbrush has exactly three hairs.",
    "Making a little room on the shelf…",
    "A little to the left. Perfect.",
    "The box gets a final inspection, too.",
    "Still here. This one’s taking a little longer.",
  ];
}
