import { expect, test } from "vitest";
import { lexicon, packs, sentences } from "../content";
import { optionCount } from "../engine/constants";
import { payForExpedition, type Stop } from "../engine/expedition";
import { isOn, turnWords } from "../engine/parchment";
import { beginRound, type Game, newGame } from "../engine/play";
import { seededRandom } from "../engine/random";
import { canSetOut, isHeldBack, newSentenceCount, sentenceCount, setOut } from "../screens/expeditions";
import { canFeed, ownedSections, roundWords } from "../screens/vocabulary";
import { basics, mentions, noon, seeds, state } from "./support";

const allIds = ["basics", "colors", "animals_1"].flatMap((id) => packs[id]!.words.map((word) => word.id));
/** Past the tutorial, with the starting packs and Terran Creatures 1 all learned. */
const game: Game = {
  ...newGame("hyrax", "Hop", noon),
  tutorial: null,
  ownedPacks: ["basics", "colors", "animals_1"],
  progress: { es: Object.fromEntries(allIds.map((id) => [id, state({ level: 2 })])) },
};
const only = (...ids: string[]) => turnWords(turnWords(game, allIds, false), ids, true);

/** Everything a stop shows or offers, in English. */
const shown = ({ scene, options }: Stop) => [scene.english, ...options];

test("a word that's off is in no sentence and no answer, and keeps its level", () => {
  // One of each kind of word.
  for (const id of ["zombie", "to_observe", "museum", "blue", "music"]) {
    const without = turnWords(game, [id], false);
    const { english } = Object.values(lexicon).find(({ wordId }) => wordId === id)!;
    expect(without.progress).toEqual(game.progress);
    for (let run = 0; run < 30; run++) {
      for (const stop of setOut(without).stops) {
        expect(new Set(stop.options).size).toBe(4);
        for (const text of shown(stop)) expect(mentions(text, english), text).toBe(false);
      }
    }
    expect(turnWords(without, [id], true).wordsOff.es).toEqual([]);
  }
});

test("a word that's off is never asked or offered while feeding", () => {
  const playing = turnWords({ ...game, packId: "animals_1" }, ["spider"], false);
  for (const seed of seeds(30)) {
    const { questions } = beginRound(playing, roundWords(playing), noon, seededRandom(seed));
    const ids = questions.flatMap(({ word, options }) => [word, ...options]).map(({ id }) => id);
    expect(ids).toContain("rabbit");
    expect(ids).not.toContain("spider");
  }
});

test("the English of every word is found in the sentences that use it", () => {
  for (const { english, words } of sentences) {
    for (const word of Object.values(words)) {
      expect(mentions(english, lexicon[word]!.english), `${word}: ${english}`).toBe(true);
    }
  }
});

test("the count is of sentences made only from words that are on", () => {
  const ids = ["cat", "zombie", "to_adore", "piano", "museum"];
  const wanted = sentences.filter(({ words }) =>
    Object.values(words).every((word) => ids.includes(lexicon[word]!.wordId ?? "")),
  );
  expect(sentenceCount(only(...ids))).toBe(wanted.length);
  expect(sentenceCount(only())).toBe(0);
  expect(sentenceCount(game)).toBeGreaterThan(wanted.length);
});

test("a pack's new sentences need one of its words, and only words that are on", () => {
  const start = { ...game, ownedPacks: ["basics", "colors"], progress: {} };
  const wordsOf = (...packIds: string[]) => packIds.flatMap((id) => packs[id]!.words.map((word) => word.id));
  const madeFrom = (ids: string[]) =>
    sentences.filter(({ words }) =>
      Object.values(words).every((word) => ids.includes(lexicon[word]!.wordId ?? "")),
    ).length;
  const before = madeFrom(wordsOf("basics", "colors"));
  const after = madeFrom(wordsOf("basics", "colors", "aquatic_1"));
  expect(after).toBeGreaterThan(before);
  expect(newSentenceCount(start, "aquatic_1")).toBe(after - before);
  // Meeting words changes nothing, and a pack the player has adds nothing.
  expect(newSentenceCount({ ...start, progress: game.progress }, "aquatic_1")).toBe(after - before);
  expect(newSentenceCount(start, "colors")).toBe(0);
  // Sentences that need a word that's off can't come up, whichever pack it's from.
  const without = turnWords(start, ["to_observe", "mermaid"], false);
  const on = (ids: string[]) => ids.filter((id) => isOn(without, id));
  expect(newSentenceCount(without, "aquatic_1")).toBe(
    madeFrom(on(wordsOf("basics", "colors", "aquatic_1"))) - madeFrom(on(wordsOf("basics", "colors"))),
  );
  expect(newSentenceCount(without, "aquatic_1")).toBeLessThan(after - before);
});

test("few words still make questions with four options", () => {
  // Only the moon is on, so there aren't enough other places to ask about it.
  const moon = turnWords(game, ["museum", "theater", "zoo"], false);
  for (let run = 0; run < 40; run++) {
    for (const { options } of setOut(moon).stops) expect(new Set(options).size).toBe(4);
  }
});

test("too few words hold an expedition back until they're on again", () => {
  expect(isHeldBack(only("cat"))).toBe(true);
  expect(canSetOut(game)).toBe(true);
  // Someone who hasn't learned enough yet isn't held back by the Parchment.
  expect(isHeldBack({ ...game, progress: {} })).toBe(false);
});

test("a round borrows from other packs when too few of its own words are on", () => {
  const few = { ...only("cat", "spider", "rabbit", "whale"), packId: "basics" };
  expect(roundWords(few).map(({ id }) => id)).toEqual(["cat", "spider", "rabbit", "whale"]);
  expect(canFeed(few)).toBe(true);
  for (const { options } of beginRound(few, roundWords(few), noon, seededRandom(1)).questions) {
    expect(options).toHaveLength(optionCount);
  }
  expect(canFeed(only("cat", "spider", "rabbit"))).toBe(false);
});

test("words can't be turned off before the first expedition is won", () => {
  const fresh = newGame("hyrax", "Hop", noon);
  expect(turnWords(fresh, ["cat"], false)).toBe(fresh);
  expect(isOn(turnWords(payForExpedition(fresh, noon), ["cat"], false), "cat")).toBe(false);
});

test("a word that two packs share is listed once", () => {
  const both = { ...game, ownedPacks: ["basics", "colors", "oz", "animals_1"] };
  const ids = ownedSections(both).flatMap(({ words }) => words.map(({ id }) => id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toEqual(expect.arrayContaining(basics.map(({ id }) => id)));
});
