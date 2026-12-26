import { expect, test } from "vitest";
import { lexicon, sentences } from "../content";
import type { SceneSentence } from "../engine/expedition";
import { searchSentences } from "../engine/scry";

const find = (search: string) => searchSentences(sentences, lexicon, search);
const having = (...lemmas: string[]) =>
  sentences.filter(({ words }) => lemmas.every((id) => Object.values(words).includes(id)));

test("an empty search lists every sentence", () => {
  expect(find("  ")).toEqual(sentences);
});

test("a dictionary word finds its sentences in any form, and so does each form", () => {
  // Most words are in many sentences, so each pair is checked once.
  const pairs = new Map(
    sentences.flatMap(({ words }) =>
      Object.entries(words).map(([form, id]) => [`${form} ${id}`, { form, id }] as const),
    ),
  );
  for (const { form, id } of pairs.values()) {
    expect(find(id), id).toEqual(expect.arrayContaining(having(id)));
    expect(find(form), form).toEqual(expect.arrayContaining(having(id)));
  }
  expect(having("observar").length).toBeGreaterThan(0);
  expect(find("observar")).toEqual(having("observar"));
});

test("one form finds sentences that use another", () => {
  const base = having("rojo")[0]!;
  const masculine: SceneSentence = {
    ...base,
    id: "test",
    sentence: "El gato visita el teatro rojo",
    english: "The cat visits the red theater",
    words: { gato: "gato", visita: "visitar", teatro: "teatro", rojo: "rojo" },
  };
  expect(searchSentences([base, masculine], lexicon, "roja")).toEqual([base, masculine]);
});

test("accents, capitals and unfinished words don't matter", () => {
  expect(find("DRAGON")).toEqual(having("dragón"));
  expect(find("drag")).toEqual(having("dragón"));
});

test("several words narrow it down, and English works too", () => {
  expect(having("gato", "luna").length).toBeGreaterThan(0);
  expect(find("luna gato")).toEqual(having("gato", "luna"));
  expect(find("to observe")).toEqual(having("observar"));
  expect(find("cat moon")).toEqual(having("gato", "luna"));
  expect(find("xyz")).toEqual([]);
});
