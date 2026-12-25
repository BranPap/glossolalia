import { fill, lexicon, packs, sentences, ui } from "../content";
import { introWords, stopsPerExpedition } from "../engine/constants";
import {
  type Expedition,
  type Lexicon,
  pickStops,
  sentencesWithinReach,
  startExpedition,
  type Vocabulary,
} from "../engine/expedition";
import { isOn } from "../engine/parchment";
import { type Game, introWordsLeft, isIntro, progressOf } from "../engine/play";

/** The words the player owns and hasn't turned off. */
const wordsOn = (game: Game) =>
  new Set(
    game.ownedPacks
      .flatMap((packId) => packs[packId]!.words.map(({ id }) => id))
      .filter((id) => isOn(game, id)),
  );

/** The first expedition has only words the player has met. Later ones can add one to a stop. */
function vocabularyOf(game: Game): Vocabulary {
  const on = wordsOn(game);
  // Older saves have progress on words that none of the player's packs have now.
  const met = new Set(Object.keys(progressOf(game)).filter((id) => on.has(id)));
  return { met, owned: isIntro(game) ? new Set() : on };
}

/** The sentences an expedition could use now. */
export const sentenceCount = (game: Game): number =>
  sentencesWithinReach(sentences, lexicon, vocabularyOf(game)).length;

/**
 * The sentences a pack would add: every word is on, and at least one comes only from this pack.
 * It doesn't matter which words the player has met, so the count is for once they've learned them.
 */
export function newSentenceCount(game: Game, packId: string): number {
  const possible = (ownedPacks: readonly string[]) => {
    const words = wordsOn({ ...game, ownedPacks });
    return sentencesWithinReach(sentences, lexicon, { met: words, owned: words }).length;
  };
  return possible([...game.ownedPacks, packId]) - possible(game.ownedPacks);
}

/**
 * The words that can be offered as answers. Words that are off stay out, and so do creatures
 * from packs the player skipped.
 */
export function lexiconFor(game: Game): Lexicon {
  const owned = wordsOn(game);
  return Object.fromEntries(
    Object.entries(lexicon).filter(([, { wordId }]) => !wordId || owned.has(wordId)),
  );
}

export function canSetOut(game: Game): boolean {
  if (isIntro(game) && introWordsLeft(game) > 0) return false;
  return sentenceCount(game) >= stopsPerExpedition;
}

/** Whether turning words back on is all it takes to set out. */
export const isHeldBack = (game: Game) =>
  !canSetOut(game) && canSetOut({ ...game, wordsOff: {} });

/** The line under the "set out" button: what the stops are made from, or what opens it. */
export function expeditionTheme(game: Game): string {
  const { theme, firstTheme, locked, lockedIntro } = ui.placeholder.expedition;
  if (canSetOut(game)) return fill(isIntro(game) ? firstTheme : theme, { stops: stopsPerExpedition });
  if (isHeldBack(game)) return ui.placeholder.parchment.setOutLocked;
  if (!isIntro(game)) return locked;
  return fill(lockedIntro, { total: introWords.length, met: introWords.length - introWordsLeft(game) });
}

/** An expedition from the words the player knows. Only for a player who can set out. */
export function setOut(game: Game): Expedition {
  const stops = pickStops(sentences, lexicon, vocabularyOf(game), Math.random)!;
  return startExpedition(stops, sentences, lexiconFor(game), Math.random);
}
