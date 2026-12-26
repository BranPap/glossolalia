import { expect, test } from "vitest";
import { canForageFor } from "../art/scenes/ForageArt";
import { paints } from "../art/scenes/paint";
import { foragePrompts, lexicon } from "../content";
import { bagOf, type Expedition } from "../engine/expedition";
import { canForage, forage, forageRange, pickForaging } from "../engine/forage";
import { recordForaging } from "../engine/history";
import { newGame } from "../engine/play";
import { seededRandom } from "../engine/random";
import { basics, colours, introWordIds, noon, seeds } from "./support";

const everything = new Set(Object.values(lexicon).map(({ wordId }) => wordId ?? ""));
const startingWords = new Set([...basics, ...colours].map(({ id }) => id));

/** At the end of a region, with the coins that finished regions put in the bag. */
const camp = (regions: number, strikes: number): Expedition => ({
  stops: Array(regions * 7).fill({}),
  hasRegions: true,
  isHome: false,
  index: regions * 7,
  strikes,
  dropped: 0,
  foragedAfter: 0,
});

test("every prompt says what its picture shows, and can be drawn", () => {
  expect(new Set(foragePrompts.map(({ id }) => id)).size).toBe(foragePrompts.length);
  expect(new Set(foragePrompts.map(({ sentence }) => sentence)).size).toBe(foragePrompts.length);
  for (const { sentence, english, words, picture } of foragePrompts) {
    const [, article, ...rest] = sentence.split(" ");
    expect(rest).toEqual(Object.keys(words));
    expect(Object.values(words)).toEqual([picture.id, picture.colour]);
    expect(english).toContain(` the ${lexicon[picture.colour]!.english} `);
    // The article and the colour agree with the noun.
    const isFeminine = article === "la";
    if (picture.colour.endsWith("o")) expect(rest[1]!.endsWith(isFeminine ? "a" : "o"), sentence).toBe(true);
    expect(canForageFor(picture)).toBe(true);
    expect(paints).toHaveProperty(picture.colour);
  }
});

test("prompts use only met words, and the colour always matters", () => {
  for (const met of [startingWords, everything, new Set(["piano", "blue", "red"])]) {
    for (const seed of seeds(60)) {
      const { prompt, options } = pickForaging(foragePrompts, lexicon, met, seededRandom(seed))!;
      expect(options).toContain(prompt);
      expect(new Set(options).size).toBe(options.length);
      expect(options).toHaveLength(met.size === 3 ? 2 : 3);
      for (const { words } of options) for (const id of Object.values(words)) expect(met).toContain(lexicon[id]!.wordId);
      const recoloured = options.filter((each) => each !== prompt && each.picture.id === prompt.picture.id);
      expect(recoloured.length).toBeGreaterThan(0);
      // With another thing to show, the noun matters too.
      if (met.size > 3) expect(options.some((each) => each.picture.id !== prompt.picture.id)).toBe(true);
    }
  }
});

test("red is never told from green by color alone, and too few words give nothing", () => {
  const pick = (...ids: string[]) => pickForaging(foragePrompts, lexicon, new Set(ids), seededRandom(1));
  expect(pick("piano", "red", "green")).toBeNull();
  expect(pick("piano", "red")).toBeNull();
  expect(pick(...introWordIds)).toBeNull();
});

test("10 to 40% of the bag can fall out, and at least one coin", () => {
  expect([1, 5, 15, 30, 50].map(forageRange)).toEqual([
    { min: 1, max: 1 },
    { min: 1, max: 2 },
    { min: 2, max: 6 },
    { min: 3, max: 12 },
    { min: 5, max: 20 },
  ]);
});

test("foraging costs coins either way, and only a right answer wins a strike back", () => {
  const drops = new Set<number>();
  for (const seed of seeds(80)) {
    for (const isRight of [true, false]) {
      const after = forage(camp(2, 2), isRight, seededRandom(seed));
      expect(after.strikes).toBe(isRight ? 1 : 2);
      drops.add(15 - bagOf(after));
      expect(canForage(after)).toBe(false);
    }
  }
  expect([...drops].sort()).toEqual([2, 3, 4, 5, 6]);
});

test("a player can forage once per region, and only with a strike", () => {
  expect(canForage(camp(1, 0))).toBe(false);
  const after = forage(camp(1, 2), true, seededRandom(1));
  expect(canForage(after)).toBe(false);
  const next = { ...after, stops: Array(14).fill({}), index: 14 };
  expect(canForage(next)).toBe(true);
  expect(canForage({ ...next, index: 13 })).toBe(false);
});

test("the history keeps what was shown and what was pressed", () => {
  const foraging = pickForaging(foragePrompts, lexicon, startingWords, seededRandom(1))!;
  const choice = foraging.options.find((option) => option !== foraging.prompt)!;
  const { answer, sentences } = recordForaging(newGame("hyrax", "Hop", noon), foraging, choice, lexicon, {
    run: noon, at: noon, ms: 1000,
  });
  expect(answer).toMatchObject({ exercise: "forage", kind: "forage", word: null, correct: false });
  expect(answer.options).toEqual(sentences.map(({ id }) => id));
  expect(sentences[answer.choice]!.sentence).toBe(choice.sentence);
});
