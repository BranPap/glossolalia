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
import { type Game, introWordsLeft, isIntro, progressOf } from "../engine/play";

/** The first expedition has only words the player has met. Later ones can add one to a stop. */
const vocabularyOf = (game: Game): Vocabulary => ({
  met: new Set(Object.keys(progressOf(game))),
  owned: new Set(
    isIntro(game) ? [] : game.ownedPacks.flatMap((id) => packs[id]!.words.map((word) => word.id)),
  ),
});

/** The words that can be offered as answers. Creatures from packs the player skipped stay out. */
export function lexiconFor(game: Game): Lexicon {
  const owned = new Set(game.ownedPacks.flatMap((id) => packs[id]!.words.map((word) => word.id)));
  return Object.fromEntries(
    Object.entries(lexicon).filter(([, { wordId }]) => !wordId || owned.has(wordId)),
  );
}

export function canSetOut(game: Game): boolean {
  if (isIntro(game) && introWordsLeft(game) > 0) return false;
  return sentencesWithinReach(sentences, lexicon, vocabularyOf(game)).length >= stopsPerExpedition;
}

/** The line under the "set out" button: what the stops are made from, or what opens it. */
export function expeditionTheme(game: Game): string {
  const { theme, firstTheme, locked, lockedIntro } = ui.placeholder.expedition;
  if (canSetOut(game)) return fill(isIntro(game) ? firstTheme : theme, { stops: stopsPerExpedition });
  if (!isIntro(game)) return locked;
  return fill(lockedIntro, { total: introWords, met: introWords - introWordsLeft(game) });
}

/** An expedition from the words the player knows. Only for a player who can set out. */
export function setOut(game: Game): Expedition {
  const stops = pickStops(sentences, lexicon, vocabularyOf(game), Math.random)!;
  return startExpedition(stops, lexiconFor(game), Math.random);
}
