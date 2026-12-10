/**
 * Who is in the visitor's photo. Every style builds its prompt for this subject, so any theme
 * (and any future product) comes out shaped for the right body: hands and legs for a person,
 * paws and a tail for a dog, wings and a beak for a bird.
 */
export type Subject = "dog" | "cat" | "bunny" | "bird" | "human" | "other";

/** Choices in the "who's in the photo" chip, in display order. Icons: Noto Emoji (public/icons/noto). */
export const SUBJECTS: readonly { id: Subject; label: string; icon: string }[] = [
  { id: "dog", label: "Dog", icon: "/icons/noto/dog.svg" },
  { id: "cat", label: "Cat", icon: "/icons/noto/cat.svg" },
  { id: "bunny", label: "Bunny", icon: "/icons/noto/bunny.svg" },
  { id: "bird", label: "Bird", icon: "/icons/noto/parrot.svg" },
  { id: "human", label: "Human", icon: "/icons/noto/human.svg" },
  { id: "other", label: "Other pet", icon: "/icons/noto/1f43e.svg" },
];

export function parseSubject(value: unknown): Subject | undefined {
  return SUBJECTS.find((s) => s.id === value)?.id;
}

/** How to describe each subject to the image model. */
type SubjectProfile = {
  /** "the ___ in this photo" */
  noun: string;
  /** What must stay the same so the figure is clearly them. */
  likeness: string;
  /** The figure's body and pose, and how costume pieces and props go on that body. */
  body: string;
};

const animalBody = (noun: string, parts: string, pose: string, holds: string) =>
  `The figure keeps a ${noun}'s natural body with its ${parts}, ${pose}; do not give it a human body or human hands. ` +
  `Costume pieces are made to fit a ${noun}'s body and head, and props are ${holds}.`;

const PROFILES: Record<Subject, SubjectProfile> = {
  human: {
    noun: "person",
    likeness:
      "Keep this exact person: the same face, gender, age, skin tone, hairstyle and hair colour as in the photo. " +
      "Do not add glasses, a beard or anything else they don't have.",
    body:
      "The figure has a human body with two arms, two legs and hands, standing upright in a confident pose. " +
      "Costume pieces are worn on their body and head, and props are held in their hands or placed beside them.",
  },
  dog: {
    noun: "dog",
    likeness: "Keep it clearly recognisable as this exact dog: its breed, fur colours and markings, face, ears and tail.",
    body: animalBody("dog", "four legs, paws and tail", "sitting or standing on its four paws", "held in its front paws or placed beside it"),
  },
  cat: {
    noun: "cat",
    likeness: "Keep it clearly recognisable as this exact cat: its breed, fur colours and markings, face, ears and tail.",
    body: animalBody("cat", "four legs, paws and tail", "sitting or standing on its four paws", "held in its front paws or placed beside it"),
  },
  bunny: {
    noun: "rabbit",
    likeness: "Keep it clearly recognisable as this exact rabbit: its breed, fur colours and markings, face and ears.",
    body: animalBody("rabbit", "long ears, paws and fluffy tail", "sitting up on its back legs", "held in its front paws or placed beside it"),
  },
  bird: {
    noun: "bird",
    likeness: "Keep it clearly recognisable as this exact bird: its species, feather colours and markings, beak and eyes.",
    body: animalBody("bird", "wings, feet and beak", "perched upright", "held in its feet or beak, or placed beside it"),
  },
  other: {
    noun: "animal",
    likeness: "Keep it clearly recognisable as this exact animal: its species, colours, markings, face and body shape.",
    body: animalBody("animal", "own legs or limbs, face and tail if it has one", "in a natural upright pose", "held by it or placed beside it"),
  },
};

/** The subject's part of every prompt: who to turn into the design, and how its body takes the costume. */
export function subjectPrompt(subject: Subject): { noun: string; likeness: string; body: string } {
  const p = PROFILES[subject];
  return {
    noun: p.noun,
    likeness: p.likeness,
    body:
      subject === "human"
        ? p.body
        : `${p.body} If a costume piece repeats something the ${p.noun} already has (ears, wings or a tail), leave that piece out.`,
  };
}
