import {
  balance,
  type CoinEntry,
  coinsForFeeding,
  coinsForMastery,
  masteryKey,
} from "./coins";
import { friendStartingSatiation, startingSatiation } from "./constants";
import type { Species } from "./mood";
import type { Random } from "./random";
import type { Progress } from "./repetition";
import { answerQuestion, currentQuestion, type Outcome, type Round, startRound } from "./round";
import { feed, isTooFull, satiationAt } from "./satiation";
import { recordPlay, type Streak } from "./streak";
import type { Word } from "./words";

/** A creature that isn't out. Its satiation is paused. */
export interface Resting {
  name: string;
  satiation: number;
}

/** Everything the player keeps between visits. Times are epoch milliseconds. */
export interface Game {
  /** The creature that's out. */
  creature: { species: Species; name: string; satiation: number; fedAt: number };
  /** The others, once they have been out. */
  resting: Readonly<Partial<Record<Species, Resting>>>;
  language: "es";
  packId: string;
  /** Word progress by language, then by word id. */
  progress: Readonly<Record<string, Progress>>;
  /** The coin ledger; see coins.ts. */
  coins: readonly CoinEntry[];
  streak: Streak;
  snacksEaten: number;
  roundsPlayed: number;
  startedAt: number;
  sounds: boolean;
}

export function newGame(name: string, at: number, sounds = true): Game {
  return {
    creature: { species: "hyrax", name, satiation: startingSatiation, fedAt: at },
    resting: {},
    language: "es",
    packId: "starter",
    progress: {},
    coins: [],
    streak: { days: 0, lastDay: "" },
    snacksEaten: 0,
    roundsPlayed: 0,
    startedAt: at,
    sounds,
  };
}

export const progressOf = (game: Game): Progress => game.progress[game.language] ?? {};
export const coinCount = (game: Game) => balance(game.coins);

/**
 * Brings another creature out. The one going home pauses where it is, and picks
 * up from there next time. `defaultName` is for one that has never been out.
 */
export function switchCreature(
  game: Game,
  species: Species,
  defaultName: string,
  at: number,
): Game {
  const { creature } = game;
  if (creature.species === species) return game;
  const { [species]: arriving, ...others } = game.resting;
  return {
    ...game,
    creature: {
      species,
      name: arriving?.name ?? defaultName,
      satiation: arriving?.satiation ?? friendStartingSatiation,
      fedAt: at,
    },
    resting: {
      ...others,
      [creature.species]: { name: creature.name, satiation: satiationAt(creature, at) },
    },
  };
}

export function beginRound(
  game: Game,
  words: readonly Word[],
  at: number,
  random: Random,
): Round {
  return startRound(
    words,
    progressOf(game),
    isTooFull(satiationAt(game.creature, at)),
    at,
    random,
  );
}

export interface AnswerResult extends Outcome {
  /** False when a right answer came with the creature already at 100%. */
  ate: boolean;
  fillCoins: number;
  masteryCoins: number;
}

/** Records one answer: word progress, feeding, coins and the day's streak. */
export function playAnswer(
  game: Game,
  round: Round,
  choice: Word,
  words: readonly Word[],
  at: number,
  random: Random,
): { game: Game; round: Round; result: AnswerResult } {
  const progress = progressOf(game);
  const answer = answerQuestion(round, progress, choice, words, at, random);
  const wordId = currentQuestion(round)!.word.id;

  const before = satiationAt(game.creature, at);
  const { eaten, ...fed } = feed(game.creature, answer.outcome.snack, at);
  const fillCoins = coinsForFeeding(before, fed.satiation);

  const key = masteryKey(game.language, wordId);
  const masteryCoins = coinsForMastery(
    progress[wordId]?.level ?? 0,
    answer.progress[wordId]!.level,
    key,
    game.coins,
  );

  const coins = [...game.coins];
  if (fillCoins > 0) coins.push({ amount: fillCoins, reason: "fill-up", date: at });
  if (masteryCoins > 0) coins.push({ amount: masteryCoins, reason: "mastery", key, date: at });

  const ate = eaten > 0;
  return {
    game: {
      ...game,
      creature: ate ? { ...game.creature, ...fed } : game.creature,
      progress: { ...game.progress, [game.language]: answer.progress },
      coins,
      // iOS does this when the round ends or is closed. A web page can vanish
      // at any moment, so each answer counts the day straight away.
      streak: recordPlay(game.streak, at),
      snacksEaten: game.snacksEaten + (ate ? 1 : 0),
    },
    round: answer.round,
    result: { ...answer.outcome, ate, fillCoins, masteryCoins },
  };
}

/** Call when a round is played to the end; closing one early doesn't count. */
export const finishRound = (game: Game): Game => ({
  ...game,
  roundsPlayed: game.roundsPlayed + 1,
});
