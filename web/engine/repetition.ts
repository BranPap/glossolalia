import { levelIntervals, masteredLevel, maxLevel } from "./constants";

/** What is remembered about a word the player has met. */
export interface WordState {
  /** 0 to 5 (Leitner boxes). */
  level: number;
  due: number;
  rightCount: number;
  wrongCount: number;
  lastSeen: number;
}

export type Progress = Readonly<Record<string, WordState>>;

export function newWordState(at: number): WordState {
  return { level: 0, due: at, rightCount: 0, wrongCount: 0, lastSeen: at };
}

export function recordRight(state: WordState, at: number): WordState {
  const level = Math.min(maxLevel, state.level + 1);
  return {
    ...state,
    level,
    due: at + levelIntervals[level]!,
    rightCount: state.rightCount + 1,
    lastSeen: at,
  };
}

export function recordWrong(state: WordState, at: number): WordState {
  return { ...state, level: 0, due: at, wrongCount: state.wrongCount + 1, lastSeen: at };
}

export const isDue = (state: WordState, at: number) => state.due <= at;
export const isMastered = (state: WordState) => state.level >= masteredLevel;

export interface PackProgress {
  total: number;
  met: number;
  mastered: number;
  due: number;
}

/** Counts for the home screen, over one list of words. */
export function summarize(
  words: readonly { id: string }[],
  progress: Progress,
  at: number,
): PackProgress {
  const states = words.flatMap(({ id }) => progress[id] ?? []);
  return {
    total: words.length,
    met: states.length,
    mastered: states.filter(isMastered).length,
    due: states.filter((state) => isDue(state, at)).length,
  };
}
