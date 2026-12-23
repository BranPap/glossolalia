import {
  fewWordsMetLimit,
  newWordsAfterwards,
  newWordsWhileFewMet,
  pictureQuestionsFromLevel,
  retrySnack,
  roundLength,
  snack,
} from "./constants";
import { pickOptions } from "./options";
import { type Random, randomBelow, shuffled } from "./random";
import { isDue, newWordState, type Progress, recordRight, recordWrong } from "./repetition";
import type { Word } from "./words";

/**
 * meaningFirst: see the new language, pick the English.
 * englishFirst: see the English, pick the word.
 * pictureFirst: see only the picture, pick the word.
 */
export type Direction = "meaningFirst" | "englishFirst" | "pictureFirst";

/**
 * review: a met word that was due. newWord: a first meeting, with an intro card.
 * newWordSecond: the same word again, English first. filler: a met word that
 * wasn't due. retry: the second try after a miss.
 */
export type QuestionKind = "review" | "newWord" | "newWordSecond" | "filler" | "retry";

export interface Question {
  word: Word;
  direction: Direction;
  kind: QuestionKind;
  options: Word[];
}

export function reviewDirection(level: number, hasPicture: boolean, random: Random): Direction {
  if (level < pictureQuestionsFromLevel) return "meaningFirst";
  const choices = ["meaningFirst", "englishFirst", "pictureFirst"] as const;
  return choices[randomBelow(hasPicture ? 3 : 2, random)]!;
}

/** `promisedNewWords` are met this round even if words that are due have to wait. */
export function buildRound(
  words: readonly Word[],
  progress: Progress,
  at: number,
  random: Random,
  promisedNewWords = 0,
): Question[] {
  const met = words.flatMap((word) => {
    const state = progress[word.id];
    return state ? [{ word, state }] : [];
  });

  const ask = (word: Word, direction: Direction, kind: QuestionKind): Question => ({
    word,
    direction,
    kind,
    options: pickOptions(word, words, random, { byPicture: direction === "pictureFirst" }),
  });
  const askMet = ({ word, state }: (typeof met)[number], kind: QuestionKind) =>
    ask(word, reviewDirection(state.level, word.emoji !== "", random), kind);

  // 1. Due words, the longest overdue first.
  const others = met
    .filter(({ state }) => isDue(state, at))
    .sort((a, b) => a.state.due - b.state.due)
    .slice(0, roundLength - Math.min(promisedNewWords, words.length - met.length))
    .map((entry) => askMet(entry, "review"));

  // 2. New words, in teaching order.
  const newWordLimit =
    promisedNewWords ||
    (met.length < fewWordsMetLimit ? newWordsWhileFewMet : newWordsAfterwards);
  const firsts = words
    .filter((word) => !progress[word.id])
    .slice(0, Math.min(newWordLimit, roundLength - others.length))
    .map((word) => ask(word, "meaningFirst", "newWord"));

  // 3. Still short: a second question for each new word.
  const seconds = firsts
    .slice(0, roundLength - others.length - firsts.length)
    .map(({ word }) => ask(word, "englishFirst", "newWordSecond"));

  // 4. Still short: words that aren't due, the least recently seen first.
  const stillFree = roundLength - others.length - firsts.length - seconds.length;
  others.push(
    ...met
      .filter(({ state }) => !isDue(state, at))
      .sort((a, b) => a.state.lastSeen - b.state.lastSeen)
      .slice(0, stillFree)
      .map((entry) => askMet(entry, "filler")),
  );

  // 5. Shuffle the reviews and drop the new words among them, still in order.
  const round = shuffled(others, random);
  const slots = shuffled([...Array(others.length + firsts.length).keys()], random)
    .slice(0, firsts.length)
    .sort((a, b) => a - b);
  slots.forEach((slot, i) => round.splice(slot, 0, firsts[i]!));

  // A second question comes after the first, and not straight after if there's room.
  for (const second of seconds) {
    const first = round.findIndex(
      ({ kind, word }) => kind === "newWord" && word.id === second.word.id,
    );
    const earliest = Math.min(first + 2, round.length);
    round.splice(earliest + randomBelow(round.length - earliest + 1, random), 0, second);
  }
  return round;
}

/** One round in progress. Feeding and coins are worked out in play.ts. */
export interface Round {
  questions: readonly Question[];
  index: number;
  /** Started while the creature was too full to eat: no snacks. */
  isPractice: boolean;
  answered: number;
  right: number;
}

export interface Outcome {
  correct: boolean;
  /** What the answer earned: 10, 5 on a second try, 0 for a miss or in practice. */
  snack: number;
  /** The missed word will come back at the end of the round. */
  comesBack: boolean;
}

export function startRound(
  words: readonly Word[],
  progress: Progress,
  isPractice: boolean,
  at: number,
  random: Random,
  promisedNewWords = 0,
): Round {
  const questions = buildRound(words, progress, at, random, promisedNewWords);
  return { questions, index: 0, isPractice, answered: 0, right: 0 };
}

export const currentQuestion = (round: Round) => round.questions[round.index];
export const nextQuestion = (round: Round): Round => ({ ...round, index: round.index + 1 });

export function answerQuestion(
  round: Round,
  progress: Progress,
  choice: Word,
  words: readonly Word[],
  at: number,
  random: Random,
): { round: Round; progress: Progress; outcome: Outcome } {
  const question = currentQuestion(round);
  if (!question) throw new Error("The round is already over");
  const { word, kind } = question;
  const correct = choice.id === word.id;

  const before = progress[word.id] ?? newWordState(at);
  const after = correct ? recordRight(before, at) : recordWrong(before, at);

  // One second try per word per round.
  const comesBack =
    !correct && !round.questions.some((q) => q.kind === "retry" && q.word.id === word.id);
  const questions = comesBack
    ? [
        ...round.questions,
        {
          word,
          direction: "meaningFirst" as const,
          kind: "retry" as const,
          options: pickOptions(word, words, random, { including: choice }),
        },
      ]
    : round.questions;

  const earned = kind === "retry" ? retrySnack : snack;
  return {
    round: {
      ...round,
      questions,
      answered: round.answered + 1,
      right: round.right + (correct ? 1 : 0),
    },
    progress: { ...progress, [word.id]: after },
    outcome: { correct, snack: correct && !round.isPractice ? earned : 0, comesBack },
  };
}
