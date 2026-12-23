import { type Game, isIntro } from "./play";

// The Parchment of Polyglossia lists every word the player has. A word that's turned off
// stays out of the whole game, wrong answers included, and keeps its level for later.

export function isOn(game: Game, wordId: string): boolean {
  return !game.wordsOff[game.language]?.includes(wordId);
}

/** The intro needs its ten words, so they can't be turned off until it's over. */
export const canTurnWords = (game: Game) => !isIntro(game);

/** Turns words on or off in the language being learned. */
export function turnWords(game: Game, wordIds: readonly string[], on: boolean): Game {
  if (!canTurnWords(game)) return game;
  const others = (game.wordsOff[game.language] ?? []).filter((id) => !wordIds.includes(id));
  return {
    ...game,
    wordsOff: { ...game.wordsOff, [game.language]: on ? others : [...others, ...wordIds] },
  };
}
