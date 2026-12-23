import { freePacks, gCapId, tutorialPrice } from "./constants";
import { coinCount, type Game, introWordsLeft, isIntro } from "./play";

// The strict tutorial: feed twice to learn ten words, win an expedition made from
// them, then spend the coins on the G cap and a first pack of their choice.

export const tutorialSteps = [
  "feed",
  /** Not enough words to set out yet. */
  "feedMore",
  "expedition",
  /** Too few coins for what's left to buy. */
  "coins",
  "cap",
  /** Buy a first pack. Saves keep these names, so this one stays from when it was a starter pack. */
  "starterPack",
  "switchPack",
] as const;
export type TutorialStep = (typeof tutorialSteps)[number];

const ownsCap = (game: Game) => game.ownedItems.includes(gCapId);
/** The newest pack that didn't come free. */
export const newestPack = (game: Game) =>
  game.ownedPacks.findLast((id) => !freePacks.includes(id));

/** Until both tutorial buys are made, nothing else in the shop is for sale. */
export const isShopLocked = (game: Game) =>
  game.tutorial !== null && !(ownsCap(game) && newestPack(game) !== undefined);

/** What the player should do next, or null once the tutorial is over. */
export function tutorialStep(game: Game): TutorialStep | null {
  if (!game.tutorial) return null;
  if (isIntro(game)) {
    if (introWordsLeft(game) === 0) return "expedition";
    return game.roundsPlayed > 0 ? "feedMore" : "feed";
  }
  if (isShopLocked(game)) {
    if (coinCount(game) < tutorialPrice) return "coins";
    return ownsCap(game) ? "starterPack" : "cap";
  }
  return "switchPack";
}

/** Remembers that a step was pointed out. The last one ends the tutorial. */
export function markSeen(game: Game, step: TutorialStep): Game {
  if (!game.tutorial || game.tutorial.seen.includes(step)) return game;
  if (step === "switchPack") return { ...game, tutorial: null };
  return { ...game, tutorial: { seen: [...game.tutorial.seen, step] } };
}
