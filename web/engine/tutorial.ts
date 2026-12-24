import { coloursPackId, freePacks, gCapId, shopPackIds, tutorialPrice } from "./constants";
import { coinCount, type Game, introWordsLeft, isFirstLesson, isIntro } from "./play";

// The strict tutorial: feed once to learn some cognates, switch to the colours, feed again to
// learn a few, win an expedition made from all of those words, then spend the coins on the G cap
// and a first pack of their choice. Each part of the game opens when its step comes, and the
// Parchment is last.

export const tutorialSteps = [
  "feed",
  /** Switch to the colours for the second lesson. */
  "swapPacks",
  /** The second lesson. */
  "feedMore",
  "expedition",
  /** Too few coins for what's left to buy. */
  "coins",
  "cap",
  /** Buy a first pack. Saves keep these names, so this one stays from when it was a starter pack. */
  "starterPack",
  "switchPack",
  /** The Parchment opens. */
  "parchment",
] as const;
export type TutorialStep = (typeof tutorialSteps)[number];

const ownsCap = (game: Game) => game.ownedItems.includes(gCapId);
/** The newest pack that didn't come free. */
export const newestPack = (game: Game) =>
  game.ownedPacks.findLast((id) => !freePacks.includes(id));

/** With none, the cap is the only thing to buy. */
const hasPacksForSale = () => shopPackIds.some((id) => !freePacks.includes(id));

/** Until the tutorial's buys are made, nothing else in the shop is for sale. */
export const isShopLocked = (game: Game) =>
  game.tutorial !== null && !(ownsCap(game) && (newestPack(game) !== undefined || !hasPacksForSale()));

/** What the player should do next, or null once the tutorial is over. */
export function tutorialStep(game: Game): TutorialStep | null {
  if (!game.tutorial) return null;
  if (isIntro(game)) {
    if (introWordsLeft(game) === 0) return "expedition";
    if (isFirstLesson(game)) return "feed";
    return game.packId === coloursPackId ? "feedMore" : "swapPacks";
  }
  if (isShopLocked(game)) {
    if (coinCount(game) < tutorialPrice) return "coins";
    return ownsCap(game) ? "starterPack" : "cap";
  }
  if (newestPack(game) && !game.tutorial.seen.includes("switchPack")) return "switchPack";
  return "parchment";
}

/** The player can switch packs for the second lesson, then not again until the tutorial is over. */
export function arePacksLocked(game: Game): boolean {
  const step = tutorialStep(game);
  return step !== null && step !== "swapPacks" && step !== "feedMore" && step !== "switchPack";
}

export const isParchmentLocked = (game: Game) =>
  game.tutorial !== null && tutorialStep(game) !== "parchment";

/** Remembers that a step was pointed out. The last one ends the tutorial. */
export function markSeen(game: Game, step: TutorialStep): Game {
  if (!game.tutorial || game.tutorial.seen.includes(step)) return game;
  if (step === "parchment") return { ...game, tutorial: null };
  return { ...game, tutorial: { seen: [...game.tutorial.seen, step] } };
}
