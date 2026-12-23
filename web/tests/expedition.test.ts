import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { backdrops } from "../art/scenes/Backdrops";
import { cast } from "../art/scenes/Cast";
import { paints } from "../art/scenes/paint";
import { canDraw, SceneArt } from "../art/scenes/SceneArt";
import { templates } from "../art/scenes/templates";
import { lexicon, packs, sentences } from "../content";
import {
  answerStop,
  type Expedition,
  outcomeOf,
  payForExpedition,
  pickStops,
  type SceneSentence,
  sentencesWithinReach,
  startExpedition,
} from "../engine/expedition";
import { type Game, coinCount, newGame } from "../engine/play";
import { introWords } from "../engine/constants";
import { seededRandom } from "../engine/random";
import { readSave, toSave } from "../save/file";
import { lexiconFor } from "../screens/expeditions";
import { basics, noon, seeds } from "./support";

const fiveStops = sentences.slice(0, 5);
const start = (seed: number) => startExpedition(fiveStops, lexicon, seededRandom(seed));

/** Answers each stop in turn, right or wrong, until the expedition ends. */
function play(expedition: Expedition, answers: readonly boolean[]): Expedition {
  return answers.reduce((current, isRight) => {
    const { answer, options } = current.stops[current.index]!;
    return answerStop(current, isRight ? answer : options.find((option) => option !== answer)!);
  }, expedition);
}

const batchFolder = "scripts/scenes/batches/";
const batches = readdirSync(batchFolder).flatMap(
  (file) => JSON.parse(readFileSync(batchFolder + file, "utf8")) as SceneSentence[],
);

test("every sentence, shipped or waiting for its check, is complete and can be drawn", () => {
  for (const { id, sentence, english, wrongEnglish, words, picture } of [...sentences, ...batches]) {
    expect(new Set([english, ...wrongEnglish]).size, id).toBe(4);
    const forms = sentence.match(/\p{L}+/gu)!;
    for (const [form, word] of Object.entries(words)) {
      expect(forms, id).toContain(form);
      expect(lexicon, id).toHaveProperty(word);
    }
    expect(canDraw(picture), `${id} can be drawn`).toBe(true);

    // The picture shows what the sentence says, colours included.
    const parts = [...picture.who, picture.what, ...(picture.where ? [picture.where] : [])];
    const drawn = [picture.verb, ...parts.flatMap(({ id, colour }) => (colour ? [id, colour] : [id]))];
    expect(drawn.sort(), id).toEqual(Object.values(words).sort());
    for (const { colour } of parts) if (colour) expect(paints).toHaveProperty(colour);
  }
});

test("shipped sentences match their drafts", () => {
  const script = execFileSync("node", ["scripts/scenes/make-sentences.mjs"], { encoding: "utf8" });
  const drafts = [...(JSON.parse(script) as SceneSentence[]), ...batches];
  expect(new Set(drafts.map(({ id }) => id)).size).toBe(drafts.length);
  for (const { wrongEnglish: _, ...stop } of sentences) {
    expect(drafts.find(({ id }) => id === stop.id)).toMatchObject(stop);
  }
});

test("every character, colour, thing and backdrop fits every verb's template", () => {
  const colours = [undefined, ...Object.keys(paints)];
  const characters = Object.keys(cast);
  const places = Object.keys(backdrops);
  let turn = 0;
  for (const [verb, { things, maxCharacters }] of Object.entries(templates)) {
    for (const thing of Object.keys(things)) {
      for (const [i, id] of characters.entries()) {
        if (id === thing) continue;
        const other = characters.filter((each) => each !== id && each !== thing)[i % 5]!;
        for (const colour of colours) {
          // Backdrops don't depend on who stands in front of them, so they take turns.
          const place = places[turn++ % places.length]!;
          const picture = {
            who: [{ id, colour }, { id: other }].slice(0, maxCharacters),
            verb,
            what: { id: thing, colour },
            where: { id: place, colour },
          };
          expect(canDraw(picture)).toBe(true);
          const drawing = renderToStaticMarkup(createElement(SceneArt, { picture }));
          expect(drawing).not.toMatch(/NaN|undefined/);
        }
      }
    }
  }
});

const wordIdsOf = ({ words }: SceneSentence) =>
  Object.values(words).map((word) => lexicon[word]!.wordId!);
const idsIn = (...ids: string[]) => new Set(ids.flatMap((id) => packs[id]!.words.map((w) => w.id)));
const mythical = ["mermaid", "phoenix", "zombie", "mummy", "dragon"];
const without = (...left: string[]) =>
  new Set([...idsIn("basics")].filter((id) => !left.includes(id)));

test("the words in a batch are all taught by a pack", () => {
  const taught = idsIn(...Object.keys(packs));
  for (const batch of batches) for (const id of wordIdsOf(batch)) expect(taught).toContain(id);
});

test("stops hold at most one new word, always from a pack the player owns", () => {
  const animals = ["frog", "dog", "cat", "sheep", "otter"];
  const met = without(...mythical, ...animals);
  const owned = without(...mythical);
  const reach = sentencesWithinReach(batches, lexicon, { met, owned });
  expect(reach.length).toBeGreaterThan(0);
  for (const scene of reach) {
    const isNew = wordIdsOf(scene).filter((id) => !met.has(id));
    expect(isNew.length).toBeLessThanOrEqual(1);
    for (const id of isNew) expect(owned).toContain(id);
  }
  // Someone who never bought the creatures never sees one.
  expect(reach.flatMap(wordIdsOf).filter((id) => mythical.includes(id))).toEqual([]);
});

test("picked stops are five different, varied scenes, with any new word last", () => {
  const met = without(...mythical);
  const owned = idsIn(...Object.keys(packs));
  for (const seed of seeds(20)) {
    const stops = pickStops(batches, lexicon, { met, owned }, seededRandom(seed))!;
    expect(new Set(stops.map(({ id }) => id)).size).toBe(5);
    expect(new Set(stops.map(({ picture }) => picture.who[0]!.id)).size).toBeGreaterThanOrEqual(3);
    const news = stops.map((stop) => wordIdsOf(stop).filter((id) => !met.has(id)).length);
    expect(news).toEqual([...news].sort());
  }
});

test("too few sentences within reach pick nothing", () => {
  const nobody = { met: new Set<string>(), owned: idsIn("basics") };
  expect(pickStops(sentences, lexicon, nobody, seededRandom(1))).toBeNull();
});

test("the intro's ten words fill a varied expedition by themselves, and all get used", () => {
  const met = new Set(basics.slice(0, introWords).map(({ id }) => id));
  const vocabulary = { met, owned: new Set<string>() };
  const reach = sentencesWithinReach(sentences, lexicon, vocabulary);
  expect(new Set(reach.flatMap(wordIdsOf))).toEqual(met);
  for (const seed of seeds(20)) {
    const stops = pickStops(sentences, lexicon, vocabulary, seededRandom(seed))!;
    for (const stop of stops) for (const id of wordIdsOf(stop)) expect(met).toContain(id);
    expect(new Set(stops.map(({ picture }) => picture.who[0]!.id)).size).toBeGreaterThanOrEqual(3);
  }
});

test("a new pack's animals can all turn up right after the intro", () => {
  const animals = idsIn("animals_1");
  const met = new Set(basics.slice(0, introWords).map(({ id }) => id));
  const reach = sentencesWithinReach(sentences, lexicon, { met, owned: idsIn("basics", "animals_1") });
  const seen = new Set(reach.flatMap(wordIdsOf));
  for (const animal of animals) expect(seen).toContain(animal);
});

test("answers never name a creature from a pack the player doesn't own", () => {
  const game = newGame("hyrax", "Hop", noon);
  const offered = (current: Game) => Object.values(lexiconFor(current)).map(({ wordId }) => wordId);
  expect(offered(game)).not.toContain("spider");
  expect(offered(game)).toContain("dog");
  expect(offered({ ...game, ownedPacks: ["basics", "animals_1"] })).toContain("spider");
});

test("a stop asks for one word or the whole sentence, with four different options", () => {
  const stops = seeds(40).flatMap((seed) => start(seed).stops);
  for (const { scene, asked, answer, options } of stops) {
    expect(new Set(options).size).toBe(4);
    expect(options).toContain(answer);
    if (!asked) {
      expect(answer).toBe(scene.english);
      continue;
    }
    expect(scene.words[asked.form]).toBe(asked.id);
    const kinds = options.map(
      (option) => Object.values(lexicon).find(({ english }) => english === option)!.kind,
    );
    expect(new Set(kinds).size).toBe(1);
  }
  const wordStops = stops.filter(({ asked }) => asked).length / stops.length;
  expect(wordStops).toBeGreaterThan(0.35);
  expect(wordStops).toBeLessThan(0.65);
});

test("a miss is a strike and moves on, and two strikes can still win", () => {
  const partway = play(start(1), [false, true, false, true]);
  expect(partway).toMatchObject({ index: 4, strikes: 2 });
  expect(outcomeOf(partway)).toBeNull();
  expect(outcomeOf(play(partway, [true]))).toBe("won");
});

test("the third strike loses, even at the last stop", () => {
  expect(outcomeOf(play(start(1), [false, false, false]))).toBe("lost");
  expect(outcomeOf(play(start(1), [false, true, false, true, false]))).toBe("lost");
});

test("winning pays 5 coins every time, and the save still loads", () => {
  const game = payForExpedition(payForExpedition(newGame("hyrax", "Hop", noon), noon), noon);
  expect(coinCount(game)).toBe(10);
  expect(readSave(JSON.parse(JSON.stringify(toSave(game))))).toEqual({ ok: true, game });
});
