import { expect, test } from "vitest";
import { newGame } from "../engine/play";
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

test("a copy from a newer version is recognised, not guessed at", () => {
  const newer = { ...toSave(game), version: saveVersion + 1, game: "something new" };
  expect(readSave(newer)).toEqual({ ok: false, reason: "newer" });
});

test.each([
  ["not JSON", "hello"],
  ["another app's file", JSON.stringify({ version: 1, game })],
  ["no game", JSON.stringify({ ...toSave(game), game: null })],
  ["impossible satiation", JSON.stringify(toSave({ ...game, creature: { ...game.creature, satiation: 900 } }))],
  ["a broken word", JSON.stringify(toSave({ ...game, progress: { es: { hello: state({ level: 9 }) } } }))],
  ["missing coins", JSON.stringify({ ...toSave(game), game: { ...game, coins: undefined } })],
])("a damaged copy is refused: %s", (_, text) => {
  expect(readSaveText(text)).toEqual({ ok: false, reason: "damaged" });
});
