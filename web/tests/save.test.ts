import { expect, test } from "vitest";
import { newGame } from "../engine/play";
import { freePacks } from "../engine/constants";
import { readSave, readSaveText, saveVersion, toSave } from "../save/file";
import { noon, state } from "./support";

const game = {
  ...newGame("hyrax", "Hop", noon),
  progress: { es: { hello: state({ level: 2 }) } },
  coins: [{ amount: 10, reason: "fill-up", date: noon } as const],
};

test("a saved copy loads back exactly", () => {
  expect(readSaveText(JSON.stringify(toSave(game)))).toEqual({ ok: true, game });
});

test("a save with both creatures loads back exactly", () => {
  const both = {
    ...game,
    resting: { octopus: { name: "Oli", look: { hat: "hat.gcap" }, satiation: 60 } },
    ownedItems: ["hat.gcap"],
    ownedPacks: ["starter", "sampler_octopus"],
    packId: "sampler_octopus",
    tutorial: null,
  };
  expect(readSaveText(JSON.stringify(toSave(both)))).toEqual({ ok: true, game: both });
});

const worldPacks = freePacks.filter((id) => id !== "starter");

/** The parts that every version of a save has had. */
const { resting: _, ownedPacks: _p, ownedItems: _i, tutorial: _t, ...kept } = game;
const { look: _l, ...hop } = game.creature;

test("a save from before Oli keeps everything, and skips the tutorial", () => {
  const old = { ...kept, creature: hop };
  expect(readSave({ app: "glossolalia", version: 1, game: old })).toEqual({
    ok: true,
    game: { ...game, ownedPacks: ["starter", "sampler_hyrax", ...worldPacks], tutorial: null },
  });
});

test("a save from before the shop keeps both creatures, with their starter packs", () => {
  const old = { ...kept, creature: hop, resting: { octopus: { name: "Oli", satiation: 60 } } };
  expect(readSave({ app: "glossolalia", version: 2, game: old })).toEqual({
    ok: true,
    game: {
      ...game,
      resting: { octopus: { name: "Oli", look: {}, satiation: 60 } },
      ownedPacks: ["starter", "sampler_hyrax", "sampler_octopus", ...worldPacks],
      tutorial: null,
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
  ["one creature in two places", JSON.stringify(toSave({ ...game, resting: { hyrax: { name: "Hop", look: {}, satiation: 50 } } }))],
  ["a hat nobody bought", JSON.stringify(toSave({ ...game, creature: { ...game.creature, look: { hat: "hat.gcap" } } }))],
  ["a pack nobody owns", JSON.stringify(toSave({ ...game, packId: "oz" }))],
  ["a broken word", JSON.stringify(toSave({ ...game, progress: { es: { hello: state({ level: 9 }) } } }))],
  ["missing coins", JSON.stringify({ ...toSave(game), game: { ...game, coins: undefined } })],
])("a damaged copy is refused: %s", (_, text) => {
  expect(readSaveText(text)).toEqual({ ok: false, reason: "damaged" });
});
