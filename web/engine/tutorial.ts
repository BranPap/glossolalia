import { freePacks, gCapId, tutorialPrice } from "./constants";
import { coinCount, type Game, introWordsLeft, isIntro } from "./play";

// The strict tutorial: feed twice to learn ten words, win an expedition made from
// them, then spend the coins on the G cap and the first starter pack.

export const tutorialSteps = [
  "feed",
  /** Not enough words to set out yet. */
  "feedMore",
  "expedition",
  /** Too few coins for what's left to buy. */
  "coins",
  "cap",
  "starterPack",
  "switchPack",
] as const;
export type TutorialStep = (typeof tutorialSteps)[number];

const ownsCap = (game: Game) => game.ownedItems.includes(gCapId);
/** Until this one, the shop sells no other pack. */
const ownsStarterPack = (game: Game) => game.ownedPacks.some((id) => !freePacks.includes(id));

/** Until both tutorial buys are made, nothing else in the shop is for sale. */
export const isShopLocked = (game: Game) =>
  game.tutorial !== null && !(ownsCap(game) && ownsStarterPack(game));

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
