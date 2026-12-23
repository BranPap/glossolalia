import { balance } from "./coins";
import { freePacks, gCapId, tutorialPrice } from "./constants";
import { type Game, progressOf } from "./play";
import { wordsIn, type Pack } from "./words";

// The strict tutorial: feed, buy the G cap, buy the first starter pack, meet the
// rest of Basics, then switch packs. Expeditions, the Dojo and Colour hunt have
// steps in the full version, but aren't on the web.

export const tutorialSteps = [
  "feed",
  /** The first round didn't fill the creature up, so there are no coins yet. */
  "feedMore",
  "cap",
  "starterPack",
  "basics",
  "switchPack",
] as const;
export type TutorialStep = (typeof tutorialSteps)[number];

const ownsCap = (game: Game) => game.ownedItems.includes(gCapId);
/** Until this one, the shop sells no other pack. */
const ownsStarterPack = (game: Game) => game.ownedPacks.some((id) => !freePacks.includes(id));

/** Until both tutorial buys are made, nothing else in the shop is for sale. */
export const isShopLocked = (game: Game) =>
  game.tutorial !== null && !(ownsCap(game) && ownsStarterPack(game));

const hasMetAll = (game: Game, pack: Pack) =>
  wordsIn(pack, game.language).every(({ id }) => id in progressOf(game));

/** Basics comes first: other packs wait until each of its words has been met. */
export const canSwitchPacks = (game: Game, basics: Pack) =>
  game.tutorial === null || hasMetAll(game, basics);

/** What the player should do next, or null once the tutorial is over. */
export function tutorialStep(game: Game, basics: Pack): TutorialStep | null {
  if (!game.tutorial) return null;
  if (isShopLocked(game)) {
    if (balance(game.coins) < tutorialPrice) return game.roundsPlayed > 0 ? "feedMore" : "feed";
    return ownsCap(game) ? "starterPack" : "cap";
  }
  return hasMetAll(game, basics) ? "switchPack" : "basics";
}

export function markSeen(game: Game, step: TutorialStep): Game {
  if (!game.tutorial || game.tutorial.seen.includes(step)) return game;
  return { ...game, tutorial: { seen: [...game.tutorial.seen, step] } };
}
