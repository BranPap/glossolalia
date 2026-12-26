import { fill, foragePrompts, lexicon, packs, sentences, ui } from "../content";
import { expeditionCoinsLeft } from "../engine/coins";
import {
  dailyExpeditionCoins,
  introWords,
  sentencesForRegions,
  stopsPerExpedition,
  stopsPerRegion,
} from "../engine/constants";
import {
  enterRegion,
  type Expedition,
  type Lexicon,
  pickStops,
  sentencesWithinReach,
  startExpedition,
  type Vocabulary,
} from "../engine/expedition";
import { type Foraging, pickForaging } from "../engine/forage";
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

/** The sentences whose every word the player has met. A new word in reach doesn't count here. */
export const learnedSentenceCount = (game: Game): number =>
  sentencesWithinReach(sentences, lexicon, { ...vocabularyOf(game), owned: new Set() }).length;

/** Whether expeditions go on from region to region. The first one is always short. */
export const hasRegions = (game: Game) =>
  !isIntro(game) && learnedSentenceCount(game) >= sentencesForRegions;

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
export function expeditionTheme(game: Game, now: number): string {
  const { theme, firstTheme, regionsTheme, noCoinsLeft, locked, lockedIntro } = ui.placeholder.expedition;
  if (canSetOut(game)) {
    if (isIntro(game)) return fill(firstTheme, { stops: stopsPerExpedition });
    if (expeditionCoinsLeft(game.coins, now) === 0) return fill(noCoinsLeft, { limit: dailyExpeditionCoins });
    if (hasRegions(game)) return fill(regionsTheme, { stops: stopsPerRegion });
    return fill(theme, {
      stops: stopsPerExpedition,
      needed: sentencesForRegions,
      count: learnedSentenceCount(game),
    });
  }
  if (isHeldBack(game)) return ui.placeholder.parchment.setOutLocked;
  if (!isIntro(game)) return locked;
  return fill(lockedIntro, { total: introWords.length, met: introWords.length - introWordsLeft(game) });
}

/** An expedition from the words the player knows. Only for a player who can set out. */
export function setOut(game: Game): Expedition {
  const isLong = hasRegions(game);
  const count = isLong ? stopsPerRegion : stopsPerExpedition;
  const stops = pickStops(sentences, lexicon, vocabularyOf(game), Math.random, count)!;
  return startExpedition(stops, sentences, lexiconFor(game), Math.random, isLong);
}

/** The same expedition with another region ahead. */
export function goOnward(game: Game, expedition: Expedition): Expedition {
  const used = expedition.stops.map(({ scene }) => scene);
  const stops = pickStops(sentences, lexicon, vocabularyOf(game), Math.random, stopsPerRegion, used)!;
  return enterRegion(expedition, stops, sentences, lexiconFor(game), Math.random);
}

/** Something to forage for, or null if the player knows too few words for it. */
export const startForaging = (game: Game): Foraging | null =>
  pickForaging(foragePrompts, lexicon, vocabularyOf(game).met, Math.random);
