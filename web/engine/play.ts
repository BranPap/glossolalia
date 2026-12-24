import {
  balance,
  type CoinEntry,
  coinsForFeeding,
  coinsForMastery,
  masteryKey,
} from "./coins";
import { freePacks, introCognates, introWords, startingSatiation } from "./constants";
import type { Species } from "./mood";
import type { Pronouns } from "./pronouns";
import type { Random } from "./random";
import type { Progress } from "./repetition";
import { answerQuestion, currentQuestion, type Outcome, type Round, startRound } from "./round";
import { feed, isTooFull, satiationAt } from "./satiation";
import { recordPlay, type Streak } from "./streak";
import type { TutorialStep } from "./tutorial";
import type { Word } from "./words";

/** What a creature wears: at most one item id per slot. */
export interface Look {
  hat?: string;
  aura?: string;
}

/** A creature that isn't out. Its satiation is paused. */
export interface Resting {
  name: string;
  pronouns: Pronouns;
  look: Look;
  satiation: number;
}

/** Everything the player keeps between visits. Times are epoch milliseconds. */
export interface Game {
  /** The creature that's out. */
  creature: {
    species: Species;
    name: string;
    pronouns: Pronouns;
    look: Look;
    satiation: number;
    fedAt: number;
  };
  /** The other creatures the player has adopted. */
  resting: Readonly<Partial<Record<Species, Resting>>>;
  language: "es";
  /** The pack that rounds draw from, one of `ownedPacks`. */
  packId: string;
  ownedPacks: readonly string[];
  ownedItems: readonly string[];
  /** The steps already pointed out, or null once the tutorial is over; see tutorial.ts. */
  tutorial: { seen: readonly TutorialStep[] } | null;
  /** Whether the page that explains expeditions has been read. */
  sawExpeditionGuide: boolean;
  /** Whether the player has scried the sentences, past the warning about spoilers. */
  sawScryWarning: boolean;
  /** Word progress by language, then by word id. */
  progress: Readonly<Record<string, Progress>>;
  /** The ids of words turned off in the Parchment, by language; see parchment.ts. */
  wordsOff: Readonly<Record<string, readonly string[]>>;
  /** The coin ledger; see coins.ts. */
  coins: readonly CoinEntry[];
  streak: Streak;
  snacksEaten: number;
  roundsPlayed: number;
  startedAt: number;
  sounds: boolean;
}

export function newGame(
  species: Species,
  name: string,
  at: number,
  pronouns: Pronouns = "they",
  sounds = true,
): Game {
  return {
    creature: { species, name, pronouns, look: {}, satiation: startingSatiation, fedAt: at },
    resting: {},
    language: "es",
    packId: "basics",
    ownedPacks: freePacks,
    ownedItems: [],
    tutorial: { seen: [] },
    sawExpeditionGuide: false,
    sawScryWarning: false,
    progress: {},
    wordsOff: {},
    coins: [],
    streak: { days: 0, lastDay: "" },
    snacksEaten: 0,
    roundsPlayed: 0,
    startedAt: at,
    sounds,
  };
}

export const progressOf = (game: Game): Progress => game.progress[game.language] ?? {};

/** Until the first expedition is won: learn some cognates, then a few colours, then set out. The shop is shut. */
export const isIntro = (game: Game) =>
  game.tutorial !== null && expeditionsWon(game) === 0;
export const expeditionsWon = (game: Game) =>
  game.coins.filter(({ reason }) => reason === "expedition").length;
const countUnmet = (ids: readonly string[], game: Game) => ids.filter((id) => !(id in progressOf(game))).length;
/** Counted by word, because someone who began with an older version's words needs these too. */
export const introWordsLeft = (game: Game) => countUnmet(introWords, game);
/** Until the intro's cognates are met. The other pack has to wait. */
export const isFirstLesson = (game: Game) => isIntro(game) && countUnmet(introCognates, game) > 0;

export const coinCount = (game: Game) => balance(game.coins);

export const hasAdopted = (game: Game, species: Species) =>
  game.creature.species === species || species in game.resting;

/**
 * Brings another adopted creature out. The one going home pauses where it is,
 * and picks up from there next time.
 */
export function switchCreature(game: Game, species: Species, at: number): Game {
  const { [species]: arriving, ...others } = game.resting;
  if (!arriving) return game;
  const { species: leaving, name, pronouns, look } = game.creature;
  return {
    ...game,
    creature: { species, ...arriving, fedAt: at },
    resting: {
      ...others,
      [leaving]: { name, pronouns, look, satiation: satiationAt(game.creature, at) },
    },
  };
}

/** Changes an adopted creature's pronouns, whether it's out or at home. */
export function setPronouns(game: Game, species: Species, pronouns: Pronouns): Game {
  if (species === game.creature.species) {
    return { ...game, creature: { ...game.creature, pronouns } };
  }
  const resting = game.resting[species];
  if (!resting) return game;
  return { ...game, resting: { ...game.resting, [species]: { ...resting, pronouns } } };
}

/** The intro's lessons teach all their words, so the first expedition has enough. */
function newWordsPromised(game: Game): number {
  if (!isIntro(game)) return 0;
  return isFirstLesson(game) ? countUnmet(introCognates, game) : introWordsLeft(game);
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
    newWordsPromised(game),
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
