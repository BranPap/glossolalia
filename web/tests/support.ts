import { packs } from "../content";
import { HOUR } from "../engine/constants";
import type { WordState } from "../engine/repetition";
import { type Word, wordsIn } from "../engine/words";

/** A fixed noon (UTC, which vite.config.ts sets for tests), as in the iOS tests. */
export const noon = Date.UTC(2026, 10, 15, 12);
export const hours = (count: number) => noon + count * HOUR;

export const basics = wordsIn(packs.basics!, "es");
/** Twelve words, seven of them without a picture. */
export const greetings = wordsIn(packs.starter!, "es");

export function word(id: string, fields: Partial<Word> = {}): Word {
  return { id, word: id, english: `the ${id}`, emoji: "", tags: [], ...fields };
}

export function state(fields: Partial<WordState> = {}): WordState {
  return { level: 0, due: noon, rightCount: 0, wrongCount: 0, lastSeen: noon, ...fields };
}

export const seeds = (count: number) => Array.from({ length: count }, (_, i) => i + 1);
