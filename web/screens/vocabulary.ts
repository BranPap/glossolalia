import { packs } from "../content";
import { optionCount } from "../engine/constants";
import { isOn } from "../engine/parchment";
import type { Game } from "../engine/play";
import { type Pack, type Word, wordsIn } from "../engine/words";

export interface PackSection {
  pack: Pack;
  words: Word[];
}

/** Every word the player has, by pack. A word that two packs share is listed once. */
export function ownedSections(game: Game): PackSection[] {
  const listed = new Set<string>();
  return game.ownedPacks.map((packId) => {
    const pack = packs[packId]!;
    const words = wordsIn(pack, game.language).filter(({ id }) => !listed.has(id));
    for (const { id } of words) listed.add(id);
    return { pack, words };
  });
}

/** The words of the pack being learned that are on. */
export const packWordsOn = (game: Game): Word[] =>
  wordsIn(packs[game.packId]!, game.language).filter(({ id }) => isOn(game, id));

/**
 * The words a round is made from: the pack's, or if too few of those are on to fill a
 * question's options, every word that is, the pack's first.
 */
export function roundWords(game: Game): Word[] {
  const fromPack = packWordsOn(game);
  if (fromPack.length >= optionCount) return fromPack;
  const others = ownedSections(game)
    .flatMap(({ words }) => words)
    .filter(({ id }) => isOn(game, id) && !fromPack.some((word) => word.id === id));
  return [...fromPack, ...others];
}

export const canFeed = (game: Game) => roundWords(game).length >= optionCount;
