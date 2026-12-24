import { packs } from "../content";
import { HOUR, introCognates, introColours } from "../engine/constants";
import type { WordState } from "../engine/repetition";
import { type Word, wordsIn } from "../engine/words";

/** A fixed noon (UTC, which vite.config.ts sets for tests), as in the iOS tests. */
export const noon = Date.UTC(2026, 10, 15, 12);
export const hours = (count: number) => noon + count * HOUR;

export const basics = wordsIn(packs.basics!, "es");
export const colours = wordsIn(packs.colors!, "es");
/** What the intro teaches, in order. */
export const introWordIds = [...basics.slice(0, introCognates), ...colours.slice(0, introColours)].map(({ id }) => id);
/** Twelve words, seven of them without a picture. */
export const greetings = wordsIn(packs.starter!, "es");

export function word(id: string, fields: Partial<Word> = {}): Word {
  return { id, word: id, english: `the ${id}`, emoji: "", tags: [], ...fields };
}

export function state(fields: Partial<WordState> = {}): WordState {
  return { level: 0, due: noon, rightCount: 0, wrongCount: 0, lastSeen: noon, ...fields };
}

export const seeds = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

/** Whether an English sentence has this word in it: "the dogs listen" has "dog" and "to listen to". */
export function mentions(text: string, english: string): boolean {
  const stem = english.replace(/^to /, "").split(" ")[0]!;
  return new RegExp(`\\b${stem}(s|es)?\\b`, "i").test(text);
}
