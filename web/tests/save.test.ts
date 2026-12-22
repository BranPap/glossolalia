import { expect, test } from "vitest";
import { newGame, switchCreature } from "../engine/play";
import { readSave, readSaveText, saveVersion, toSave } from "../save/file";
import { noon, state } from "./support";

const game = {
  ...newGame("Hop", noon),
  progress: { es: { hello: state({ level: 2 }) } },
  coins: [{ amount: 10, reason: "fill-up", date: noon } as const],
};

test("a saved copy loads back exactly", () => {
  expect(readSaveText(JSON.stringify(toSave(game)))).toEqual({ ok: true, game });
});

test("a save with both creatures loads back exactly", () => {
  const both = switchCreature(game, "octopus", "Oli", noon);
  expect(readSaveText(JSON.stringify(toSave(both)))).toEqual({ ok: true, game: both });
});

test("a save from before Oli keeps everything", () => {
  const { resting: _, ...old } = game;
  expect(readSave({ app: "glossolalia", version: 1, game: old })).toEqual({ ok: true, game });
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
  ["one creature in two places", JSON.stringify(toSave({ ...game, resting: { hyrax: { name: "Hop", satiation: 50 } } }))],
  ["a broken word", JSON.stringify(toSave({ ...game, progress: { es: { hello: state({ level: 9 }) } } }))],
  ["missing coins", JSON.stringify({ ...toSave(game), game: { ...game, coins: undefined } })],
])("a damaged copy is refused: %s", (_, text) => {
  expect(readSaveText(text)).toEqual({ ok: false, reason: "damaged" });
});
