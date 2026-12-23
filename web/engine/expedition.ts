import { coinsPerExpedition, optionCount, strikesAllowed } from "./constants";
import type { Game } from "./play";
import { type Random, randomBelow, shuffled } from "./random";

// An expedition is a run of stops. Each stop is a scene described by a sentence that a
// speaker has approved, with one exercise about it. A miss is a strike and the
// expedition moves on; the last strike ends it.

/** Something in a scene, by its dictionary word, painted if the sentence gives it a colour. */
export interface ScenePart {
  id: string;
  colour?: string;
}

export interface ScenePicture {
  who: readonly ScenePart[];
  verb: string;
  what: ScenePart;
  where?: ScenePart;
}

export interface SceneSentence {
  id: string;
  sentence: string;
  english: string;
  wrongEnglish: readonly string[];
  /** Dictionary words by how they appear in the sentence. Grammatical words are left out. */
  words: Readonly<Record<string, string>>;
  picture: ScenePicture;
}

export interface SceneWord {
  kind: string;
  english: string;
}
export type Lexicon = Readonly<Record<string, SceneWord>>;

export interface Stop {
  scene: SceneSentence;
  /** The word asked about, or null when the question is the whole sentence. */
  asked: { form: string; id: string } | null;
  answer: string;
  options: readonly string[];
}

export interface Expedition {
  stops: readonly Stop[];
  /** Where the player is, or how many stops there are once they've passed the last. */
  index: number;
  strikes: number;
}

export function startExpedition(
  scenes: readonly SceneSentence[],
  lexicon: Lexicon,
  random: Random,
): Expedition {
  const stops = scenes.map((scene) =>
    random() < 0.5 ? askSentence(scene, random) : askWord(scene, lexicon, random),
  );
  return { stops, index: 0, strikes: 0 };
}

function askSentence(scene: SceneSentence, random: Random): Stop {
  const options = shuffled([scene.english, ...scene.wrongEnglish], random);
  return { scene, asked: null, answer: scene.english, options };
}

/** The wrong options are the same kind of word, so grammar alone doesn't give it away. */
function askWord(scene: SceneSentence, lexicon: Lexicon, random: Random): Stop {
  const words = Object.entries(scene.words);
  const [form, id] = words[randomBelow(words.length, random)]!;
  const { kind, english: answer } = lexicon[id]!;
  const others = Object.values(lexicon)
    .filter((word) => word.kind === kind && word.english !== answer)
    .map((word) => word.english);
  const wrong = shuffled(others, random).slice(0, optionCount - 1);
  return { scene, asked: { form, id }, answer, options: shuffled([answer, ...wrong], random) };
}

/** Answers the current stop and moves past it. */
export function answerStop(expedition: Expedition, choice: string): Expedition {
  const isRight = choice === expedition.stops[expedition.index]!.answer;
  return {
    ...expedition,
    index: expedition.index + 1,
    strikes: expedition.strikes + (isRight ? 0 : 1),
  };
}

export function outcomeOf({ stops, index, strikes }: Expedition): "won" | "lost" | null {
  if (strikes >= strikesAllowed) return "lost";
  return index >= stops.length ? "won" : null;
}

export const payForExpedition = (game: Game, at: number): Game => ({
  ...game,
  coins: [...game.coins, { amount: coinsPerExpedition, reason: "expedition", date: at }],
});
