import { optionCount } from "./constants";
import { type Random, shuffled } from "./random";
import type { Word } from "./words";

// Wrong answers are drawn at random, weighted toward words that are easy to
// confuse with the answer: 60% shared topic tags, 40% similar spelling.
const meaningWeight = 0.6;
const spellingWeight = 0.4;
/** Every word keeps a small chance, for variety. */
const baseWeight = 0.08;

const articles = new Set(["el", "la", "los", "las", "ο", "η", "το", "οι", "τα"]);

/** Lowercase, without accents or a leading article. */
export function normalize(text: string): string {
  const words = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ς", "σ")
    .split(" ")
    .filter(Boolean);
  if (words.length > 1 && articles.has(words[0]!)) words.shift();
  return words.join(" ");
}

function letterPairs(text: string): Map<string, number> {
  const letters = [..."^", ...text, "$"];
  const counts = new Map<string, number>();
  for (let i = 0; i + 1 < letters.length; i++) {
    const pair = letters[i]! + letters[i + 1]!;
    counts.set(pair, (counts.get(pair) ?? 0) + 1);
  }
  return counts;
}

/** Cosine similarity of letter pairs, 0 to 1. Works for any alphabet. */
export function spellingSimilarity(a: string, b: string): number {
  const x = letterPairs(normalize(a));
  const y = letterPairs(normalize(b));
  let dot = 0;
  for (const [pair, count] of x) dot += count * (y.get(pair) ?? 0);
  const length = (pairs: Map<string, number>) =>
    Math.sqrt([...pairs.values()].reduce((sum, count) => sum + count * count, 0));
  return dot / (length(x) * length(y));
}

/** Shared tags over all tags. */
function tagOverlap(a: readonly string[], b: readonly string[]): number {
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : a.filter((tag) => b.includes(tag)).length / union;
}

/** 0 to 1: how easily two words are confused. */
export function similarity(a: Word, b: Word): number {
  return (
    meaningWeight * tagOverlap(a.tags, b.tags) + spellingWeight * spellingSimilarity(a.word, b.word)
  );
}

interface OptionRules {
  /** A word to offer if possible: on a second try, the wrong answer picked before. */
  including?: Word;
  /**
   * For picture-only questions: leave out look-alike pictures, and use words
   * without a picture only when too few have one, because those could fit too.
   */
  byPicture?: boolean;
}

/** Four different meanings and four different words, the answer among them. */
export function pickOptions(
  answer: Word,
  words: readonly Word[],
  random: Random,
  { including, byPicture = false }: OptionRules = {},
): Word[] {
  const chosen = [answer];

  function take(candidate: Word) {
    const clashes = chosen.some(
      (word) =>
        word.id === candidate.id ||
        word.word === candidate.word ||
        word.english.toLowerCase() === candidate.english.toLowerCase(),
    );
    if (!clashes && chosen.length < optionCount) chosen.push(candidate);
  }

  function drawFrom(candidates: readonly Word[]) {
    const pool = candidates.map((word) => ({
      word,
      weight: baseWeight + similarity(answer, word),
    }));
    while (chosen.length < optionCount && pool.length > 0) {
      let roll = random() * pool.reduce((sum, { weight }) => sum + weight, 0);
      let index = pool.findIndex(({ weight }) => (roll -= weight) < 0);
      if (index < 0) index = pool.length - 1; // rounding at the very end
      take(pool.splice(index, 1)[0]!.word);
    }
  }

  if (including) take(including);
  const others = words.filter((word) => word.id !== answer.id);
  if (byPicture) {
    const firstCharacter = (emoji: string) => emoji.codePointAt(0);
    drawFrom(
      others.filter(
        ({ emoji }) => emoji && firstCharacter(emoji) !== firstCharacter(answer.emoji),
      ),
    );
    drawFrom(others.filter(({ emoji }) => !emoji));
  } else {
    drawFrom(others);
  }
  return shuffled(chosen, random);
}
