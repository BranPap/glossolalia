import { expect, test } from "vitest";
import { newGame } from "../engine/play";
import { readSave, readSaveText, saveVersion, toSave } from "../save/file";
import { noon, state } from "./support";

const game = {
  ...newGame("hyrax", "Hop", noon),
  progress: { es: { hello: state({ level: 2 }) } },
  coins: [{ amount: 10, reason: "fill-up", date: noon } as const],
};

/** What a copy without a learning history loads with. */
const noHistory = { answers: [], sentences: [] };

test("a saved copy loads back exactly", () => {
  expect(readSaveText(JSON.stringify(toSave(game)))).toEqual({ ok: true, game, history: noHistory });
});

test("a save with both creatures loads back exactly", () => {
  const both = {
    ...game,
    resting: { octopus: { name: "Oli", pronouns: "it" as const, look: { hat: "hat.gcap" }, satiation: 60 } },
    ownedItems: ["hat.gcap"],
    ownedPacks: ["basics", "colors", "sampler_octopus"],
    packId: "sampler_octopus",
    tutorial: null,
  };
  expect(readSaveText(JSON.stringify(toSave(both)))).toEqual({ ok: true, game: both, history: noHistory });
});

/** The parts that every version of a save has had. */
const { resting: _, ownedPacks: _p, ownedItems: _i, tutorial: _t, wordsOff: _w, sawExpeditionGuide: _g, sawScryWarning: _s, ...kept } = game;
const { look: _l, pronouns: _n, ...hop } = game.creature;

test("a save from before Oli keeps everything, and skips the tutorial", () => {
  const old = { ...kept, creature: hop, packId: "starter" };
  expect(readSave({ app: "glossolalia", version: 1, game: old })).toEqual({
    ok: true,
    game: {
      ...game,
      packId: "starter",
      ownedPacks: ["basics", "colors", "starter", "sampler_hyrax", "colors_2"],
      tutorial: null,
    },
  });
});

test("a save from before the shop keeps both creatures, with their starter packs", () => {
  const old = { ...kept, packId: "starter", creature: hop, resting: { octopus: { name: "Oli", satiation: 60 } } };
  expect(readSave({ app: "glossolalia", version: 2, game: old })).toEqual({
    ok: true,
    game: {
      ...game,
      resting: { octopus: { name: "Oli", pronouns: "they", look: {}, satiation: 60 } },
      packId: "starter",
      ownedPacks: ["basics", "colors", "starter", "sampler_hyrax", "sampler_octopus", "colors_2"],
      tutorial: null,
    },
  });
});

test("the five world packs become Basics, with their words' progress and the shop kept", () => {
  const progress = { es: { dog: state({ level: 3 }), hello: state() } };
  const old = {
    ...game,
    progress,
    ownedPacks: ["starter", "world_music", "world_animals", "sampler_hyrax"],
    packId: "world_animals",
    tutorial: { seen: ["feed", "basics"] },
  };
  expect(readSave({ app: "glossolalia", version: 4, game: old })).toEqual({
    ok: true,
    game: {
      ...game,
      progress,
      ownedPacks: ["basics", "colors", "starter", "sampler_hyrax", "colors_2"],
      packId: "basics",
      tutorial: null,
    },
  });
});

test("a save from before the colours had their own pack gets it, and keeps their progress", () => {
  const progress = { es: { blue: state({ level: 3 }), zombie: state() } };
  const old = { ...game, progress, wordsOff: { es: ["red"] }, ownedPacks: ["basics", "animals_1"] };
  expect(readSave({ app: "glossolalia", version: 8, game: old })).toEqual({
    ok: true,
    game: { ...old, ownedPacks: ["basics", "colors", "animals_1"] },
  });
});

test("grey and yellow stay with players who had them", () => {
  const upgrade = (changes: object) => {
    const result = readSave({ app: "glossolalia", version: 10, game: { ...game, ...changes } });
    return result.ok ? result.game : null;
  };
  const words = { es: { gray: state({ level: 3 }), zombie: state() } };
  const won = [{ amount: 5, reason: "expedition", date: noon }];
  const all = ["basics", "colors", "colors_2"];
  expect(upgrade({ tutorial: null, packId: "colors" })).toMatchObject({ ownedPacks: all, packId: "colors", coins: game.coins });
  expect(upgrade({ progress: words, coins: won })).toMatchObject({ ownedPacks: all, progress: words });
  // Someone still in the tutorial who hasn't met them gets to choose a mini-pack.
  expect(upgrade({ coins: won })).toMatchObject({ ownedPacks: ["basics", "colors"] });
});

test("someone partway through the older intro starts from the first pack again, with their words", () => {
  const progress = { es: { zombie: state(), dragon: state({ level: 1 }) } };
  const old = { ...game, progress, packId: "colors" };
  expect(readSave({ app: "glossolalia", version: 10, game: old })).toEqual({
    ok: true,
    game: { ...old, packId: "basics" },
  });
});

test("words turned off stay off in a copy, and older saves have every word on", () => {
  const withOff = { ...game, wordsOff: { es: ["dog"] } };
  expect(readSaveText(JSON.stringify(toSave(withOff)))).toEqual({ ok: true, game: withOff, history: noHistory });
  const { wordsOff: _, ...old } = game;
  expect(readSave({ app: "glossolalia", version: 6, game: old })).toEqual({ ok: true, game });
});

test("the expedition guide is shown once, also to players with an older save", () => {
  const read = { ...game, sawExpeditionGuide: true };
  expect(readSaveText(JSON.stringify(toSave(read)))).toEqual({ ok: true, game: read, history: noHistory });
  const { sawExpeditionGuide: _, ...old } = game;
  expect(readSave({ app: "glossolalia", version: 7, game: old })).toEqual({ ok: true, game });
});

test("the spoiler warning is remembered, and still to come for players with an older save", () => {
  const warned = { ...game, sawScryWarning: true };
  expect(readSaveText(JSON.stringify(toSave(warned)))).toEqual({ ok: true, game: warned, history: noHistory });
  const { sawScryWarning: _, ...old } = game;
  expect(readSave({ app: "glossolalia", version: 9, game: old })).toEqual({ ok: true, game });
});

test("a save from before pronouns calls everyone they", () => {
  const old = {
    ...game,
    creature: { ...hop, look: {} },
    resting: { octopus: { name: "Oli", look: {}, satiation: 60 } },
  };
  expect(readSave({ app: "glossolalia", version: 5, game: old })).toEqual({
    ok: true,
    game: {
      ...game,
      resting: { octopus: { name: "Oli", pronouns: "they", look: {}, satiation: 60 } },
    },
  });
});

test("a copy from a newer version is recognised, not guessed at", () => {
  const newer = { ...toSave(game), version: saveVersion + 1, game: "something new" };
  expect(readSave(newer)).toEqual({ ok: false, reason: "newer" });
});

test.each([
  ["not JSON", "hello"],
  ["another app's file", JSON.stringify({ version: 1, game })],
  ["no game", JSON.stringify({ ...toSave(game), game: null })],
  ["impossible satiation", JSON.stringify(toSave({ ...game, creature: { ...game.creature, satiation: 900 } }))],
  ["an unknown creature", JSON.stringify(toSave(game)).replace("hyrax", "toString")],
  ["unknown pronouns", JSON.stringify(toSave(game)).replace('"they"', '"toString"')],
  ["one creature in two places", JSON.stringify(toSave({ ...game, resting: { hyrax: { name: "Hop", pronouns: "they", look: {}, satiation: 50 } } }))],
  ["a hat nobody bought", JSON.stringify(toSave({ ...game, creature: { ...game.creature, look: { hat: "hat.gcap" } } }))],
  ["a pack nobody owns", JSON.stringify(toSave({ ...game, packId: "oz" }))],
  ["a broken word", JSON.stringify(toSave({ ...game, progress: { es: { hello: state({ level: 9 }) } } }))],
  ["a broken list of words", JSON.stringify(toSave({ ...game, wordsOff: { es: [3] as never } }))],
  ["missing coins", JSON.stringify({ ...toSave(game), game: { ...game, coins: undefined } })],
])("a damaged copy is refused: %s", (_, text) => {
  expect(readSaveText(text)).toEqual({ ok: false, reason: "damaged" });
});
