import { forageCost } from "./constants";
import { bagOf, type Expedition, type Lexicon, outcomeOf, regionsDone, type ScenePart } from "./expedition";
import { type Random, randomBelow, shuffled } from "./random";

// At the end of a region, a player with a strike can forage once. They read a prompt and press
// the thing it describes. The right one wins a strike back. Some coins fall out of the bag
// whether they're right or not.

/** One thing in one colour. Like the scenes' sentences, a speaker checks each of them. */
export interface ForagePrompt {
  id: string;
  sentence: string;
  english: string;
  /** Dictionary words by how they appear in the sentence, without the opening verb. */
  words: Readonly<Record<string, string>>;
  picture: Required<ScenePart>;
}

export interface Foraging {
  prompt: ForagePrompt;
  /** What's there to press: the thing in the prompt, and one or two others. */
  options: readonly ForagePrompt[];
}

/** Colours that are hard to tell apart for some people, so a prompt never turns on them. */
const lookalikes: readonly (readonly string[])[] = [
  ["rojo", "verde", "marrón", "naranja"],
  ["rojo", "negro"],
  ["azul", "morado"],
  ["verde", "amarillo"],
  ["gris", "rosa"],
  ["blanco", "gris"],
];
const areAlike = (a: ForagePrompt, b: ForagePrompt) =>
  lookalikes.some((group) => group.includes(a.picture.colour) && group.includes(b.picture.colour));

/**
 * A prompt made only of words the player has met, or null if they know too few. One of the others
 * is the same thing in another colour. The second is another thing in the same colour if there is
 * one, so both words have to be read.
 */
export function pickForaging(
  prompts: readonly ForagePrompt[],
  lexicon: Lexicon,
  met: ReadonlySet<string>,
  random: Random,
): Foraging | null {
  const known = shuffled(
    prompts.filter(({ words }) => Object.values(words).every((id) => met.has(lexicon[id]!.wordId ?? ""))),
    random,
  );
  for (const prompt of known) {
    const { id: thing, colour } = prompt.picture;
    const recoloured = known.filter((each) => each.picture.id === thing && each !== prompt && !areAlike(each, prompt));
    if (recoloured.length === 0) continue;
    const swapped = known.filter((each) => each.picture.id !== thing && each.picture.colour === colour);
    const others = [recoloured[0]!, ...swapped, ...recoloured.slice(1)].slice(0, 2);
    return { prompt, options: shuffled([prompt, ...others], random) };
  }
  return null;
}

/** Whether this region's end still allows it. */
export const hasForaged = (expedition: Expedition) => expedition.foragedAfter === regionsDone(expedition);
export const canForage = (expedition: Expedition) =>
  outcomeOf(expedition) === "regionEnd" && expedition.strikes > 0 && !hasForaged(expedition) && bagOf(expedition) > 0;

/** The fewest and the most coins that can fall out of the bag. */
export function forageRange(bag: number): { min: number; max: number } {
  const min = Math.max(1, Math.round(bag * forageCost.min));
  return { min, max: Math.max(min, Math.round(bag * forageCost.max)) };
}

export function forage(expedition: Expedition, isRight: boolean, random: Random): Expedition {
  const { min, max } = forageRange(bagOf(expedition));
  return {
    ...expedition,
    strikes: expedition.strikes - (isRight ? 1 : 0),
    dropped: expedition.dropped + min + randomBelow(max - min + 1, random),
    foragedAfter: regionsDone(expedition),
  };
}
