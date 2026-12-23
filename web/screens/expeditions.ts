import { demoExpedition, fill, lexicon, packs, sentences, ui } from "../content";
import { stopsPerExpedition } from "../engine/constants";
import {
  type Expedition,
  pickStops,
  sentencesWithinReach,
  startExpedition,
  type Vocabulary,
} from "../engine/expedition";
import { type Game, progressOf } from "../engine/play";

const vocabularyOf = (game: Game): Vocabulary => ({
  met: new Set(Object.keys(progressOf(game))),
  owned: new Set(game.ownedPacks.flatMap((id) => packs[id]!.words.map((word) => word.id))),
});

const isEnough = (vocabulary: Vocabulary) =>
  sentencesWithinReach(sentences, lexicon, vocabulary).length >= stopsPerExpedition;

const allWords = new Set(Object.values(packs).flatMap(({ words }) => words.map(({ id }) => id)));
/** Until enough sentences are approved, knowing every word still wouldn't fill an expedition. */
const canLearnEnough = isEnough({ met: allWords, owned: allWords });

/** The line under the "set out" button: whose words the next expedition is made from. */
export function expeditionTheme(game: Game): string {
  const { theme, demoTheme, demoHint } = ui.placeholder.expedition;
  if (isEnough(vocabularyOf(game))) return fill(theme, { stops: stopsPerExpedition });
  return fill(canLearnEnough ? demoHint : demoTheme, { stops: stopsPerExpedition });
}

/** An expedition from the words the player knows, or the demo until they know enough. */
export function setOut(game: Game): Expedition {
  const stops = pickStops(sentences, lexicon, vocabularyOf(game), Math.random) ?? demoExpedition;
  return startExpedition(stops, lexicon, Math.random);
}
