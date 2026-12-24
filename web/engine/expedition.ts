import { coinsPerExpedition, optionCount, stopsPerExpedition, strikesAllowed } from "./constants";
import type { Game } from "./play";
import { type Random, randomBelow, shuffled } from "./random";

// An expedition is a run of stops. Each stop is a scene described by a sentence that a
// speaker has written, with one exercise about it. A miss is a strike and the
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
  /** Which frame it's written in. Sentences in one frame are built alike. */
  frame: string;
  sentence: string;
  english: string;
  /** Dictionary words by how they appear in the sentence. Grammatical words are left out. */
  words: Readonly<Record<string, string>>;
  picture: ScenePicture;
}

export interface SceneWord {
  kind: string;
  english: string;
  /** The word's id in its pack, where progress is kept. Missing if no pack teaches it. */
  wordId?: string;
}
export type Lexicon = Readonly<Record<string, SceneWord>>;

export interface Stop {
  scene: SceneSentence;
  /** The word asked about, or null when the question is the whole sentence. */
  asked: { form: string; id: string } | null;
  answer: string;
  options: readonly string[];
  /** The sentences whose translations are the options, in the same order. Empty for a word. */
  offered: readonly SceneSentence[];
}

export interface Expedition {
  stops: readonly Stop[];
  /** Where the player is, or how many stops there are once they've passed the last. */
  index: number;
  strikes: number;
}

/** What an expedition is built from: the ids of words the player has met, and of all they own. */
export interface Vocabulary {
  met: ReadonlySet<string>;
  owned: ReadonlySet<string>;
}

/** The sentence's words that the player hasn't met. */
const newWordsIn = ({ words }: SceneSentence, lexicon: Lexicon, met: Vocabulary["met"]) =>
  Object.values(words).filter((word) => !met.has(lexicon[word]!.wordId ?? ""));

/**
 * The sentences a player is ready for: at most one word is new, and it comes from a pack they
 * own. So nobody meets a creature they didn't choose.
 */
export function sentencesWithinReach(
  sentences: readonly SceneSentence[],
  lexicon: Lexicon,
  { met, owned }: Vocabulary,
): SceneSentence[] {
  return sentences.filter((sentence) => {
    const newWords = newWordsIn(sentence, lexicon, met);
    return newWords.length <= 1 && newWords.every((word) => owned.has(lexicon[word]!.wordId ?? ""));
  });
}

/**
 * Picks an expedition's stops from the sentences within reach, or null if there are too few.
 * Each pick shares as little as it can with the ones before, and the stops get harder: a new
 * word, then more words, come later.
 */
export function pickStops(
  sentences: readonly SceneSentence[],
  lexicon: Lexicon,
  vocabulary: Vocabulary,
  random: Random,
): SceneSentence[] | null {
  const pool = shuffled(sentencesWithinReach(sentences, lexicon, vocabulary), random);
  if (pool.length < stopsPerExpedition) return null;

  const picked: SceneSentence[] = [];
  const seen = new Map<string, number>();
  const repeats = ({ words }: SceneSentence) =>
    Object.values(words).reduce((sum, word) => sum + (seen.get(word) ?? 0), 0) /
    Object.keys(words).length;
  while (picked.length < stopsPerExpedition) {
    const next = pool.reduce((best, each) => (repeats(each) < repeats(best) ? each : best));
    pool.splice(pool.indexOf(next), 1);
    picked.push(next);
    for (const word of Object.values(next.words)) seen.set(word, (seen.get(word) ?? 0) + 1);
  }

  const difficulty = (sentence: SceneSentence) =>
    newWordsIn(sentence, lexicon, vocabulary.met).length * 100 + Object.keys(sentence.words).length;
  return picked.sort((a, b) => difficulty(a) - difficulty(b));
}

/**
 * `lexicon` is the words that can be answers. Wrong translations come from the other `sentences`,
 * and only those made from its words.
 */
export function startExpedition(
  scenes: readonly SceneSentence[],
  sentences: readonly SceneSentence[],
  lexicon: Lexicon,
  random: Random,
): Expedition {
  const known = sentences.filter(({ words }) => Object.values(words).every((id) => id in lexicon));
  const stops = scenes.map((scene) => {
    const others = random() < 0.5 ? pickOthers(scene, known, random) : null;
    return others ? askSentence(scene, others, random) : askWord(scene, lexicon, random);
  });
  return { stops, index: 0, strikes: 0 };
}

const subjectOf = ({ picture }: SceneSentence) => picture.who.map(({ id }) => id).join(" ");

/**
 * Three sentences whose translations are wrong for this one, or null if there are too few. They
 * share its frame, and one or two share its subject, so spotting one word isn't enough. A subject
 * with no other sentence in the frame only gets asked about word by word.
 */
function pickOthers(
  scene: SceneSentence,
  sentences: readonly SceneSentence[],
  random: Random,
): SceneSentence[] | null {
  const seen = new Set([scene.english]);
  const picture = JSON.stringify(scene.picture);
  const pool = shuffled(sentences, random).filter((each) => {
    // Two sentences with one picture say the same thing, so each translation fits both.
    const isWrong = each.frame === scene.frame && JSON.stringify(each.picture) !== picture;
    if (!isWrong || seen.has(each.english)) return false;
    seen.add(each.english);
    return true;
  });
  const alike = pool.filter((each) => subjectOf(each) === subjectOf(scene));
  const others = pool.filter((each) => subjectOf(each) !== subjectOf(scene));
  if (alike.length === 0) return null;
  const alikeCount = 1 + randomBelow(2, random);
  const picked = [...alike.slice(0, alikeCount), ...others, ...alike.slice(alikeCount)];
  return picked.length < optionCount - 1 ? null : picked.slice(0, optionCount - 1);
}

function askSentence(
  scene: SceneSentence,
  others: readonly SceneSentence[],
  random: Random,
): Stop {
  const offered = shuffled([scene, ...others], random);
  const options = offered.map(({ english }) => english);
  return { scene, asked: null, answer: scene.english, options, offered };
}

/** The wrong options are the same kind of word, so grammar alone doesn't give it away. */
function askWord(scene: SceneSentence, lexicon: Lexicon, random: Random): Stop {
  const othersLike = ({ kind, english }: SceneWord) =>
    Object.values(lexicon)
      .filter((word) => word.kind === kind && word.english !== english)
      .map((word) => word.english);
  // With words turned off, some kinds can have too few left. There are always enough verbs.
  const words = Object.entries(scene.words).filter(
    ([, id]) => othersLike(lexicon[id]!).length >= optionCount - 1,
  );
  const [form, id] = words[randomBelow(words.length, random)]!;
  const answer = lexicon[id]!.english;
  const wrong = shuffled(othersLike(lexicon[id]!), random).slice(0, optionCount - 1);
  return { scene, asked: { form, id }, answer, options: shuffled([answer, ...wrong], random), offered: [] };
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
