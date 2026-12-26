import { expect, test } from "vitest";
import { creatures, facts, lexicon, packs, pictureFor, sentences, tips, ui } from "../content";
import { freePacks, introCognates, introColours, introWords, miniPackIds, shopPackIds, stopsPerExpedition } from "../engine/constants";
import { sentencesWithinReach } from "../engine/expedition";
import { items } from "../engine/shop";
import { basics, colours, greetings } from "./support";

test("Greetings is the iOS app's twelve greetings and courtesies", () => {
  expect(greetings.map(({ id }) => id)).toEqual([
    "hello",
    "good_morning",
    "good_night",
    "goodbye",
    "good_evening",
    "thank_you",
    "please",
    "sorry",
    "youre_welcome",
    "yes",
    "no",
    "how_are_you",
  ]);
});

test("the starting packs are 20 cognates and five colours, all of them drawn in expeditions", () => {
  expect(basics).toHaveLength(20);
  expect(packs.basics!.summary).toContain("first 20 cognates");
  expect(colours).toHaveLength(5);
  const drawn = new Set(Object.values(lexicon).map(({ wordId }) => wordId));
  for (const { id } of [...basics, ...colours]) expect(drawn).toContain(id);
});

test("the intro teaches the first cognates and every colour", () => {
  expect(basics.slice(0, introCognates.length).map(({ id }) => id)).toEqual(introCognates);
  expect(colours.map(({ id }) => id)).toEqual(introColours);
});

test("each mini-pack has five words, and Rejected Vocab the ten from the other two", () => {
  const ids = (id: string) => packs[id]!.words.map((word) => word.id);
  for (const chosen of miniPackIds) {
    expect(ids(chosen)).toHaveLength(5);
    const others = miniPackIds.filter((id) => id !== chosen).flatMap(ids);
    expect(ids(`rejected_${chosen}`)).toEqual(others);
    expect(new Set([...others, ...ids(chosen), ...ids("basics"), ...ids("colors")]).size).toBe(15 + 20 + 5);
  }
});

test("the orange that's a colour and the one that's a fruit are told apart", () => {
  const all = Object.values(packs).flatMap(({ words }) => words);
  const oranges = ["orange", "orange_fruit"].map((id) => all.find((word) => word.id === id)!);
  for (const key of ["english", "emoji"] as const) expect(oranges[0]![key]).not.toBe(oranges[1]![key]);
  expect(oranges.map(({ translations }) => translations.es!.word)).toEqual(["naranja", "la naranja"]);
  expect([lexicon.naranja!.wordId, lexicon["la naranja"]!.wordId]).toEqual(["orange", "orange_fruit"]);
});

test("the mini-packs are sold together, and each pack only once an expedition can use each of their words", () => {
  const sold = miniPackIds.filter((id) => shopPackIds.includes(id));
  expect([0, miniPackIds.length]).toContain(sold.length);
  const idsOf = (id: string) => packs[id]!.words.map((word) => word.id);
  for (const id of shopPackIds.filter((id) => !freePacks.includes(id))) {
    const owned = new Set([...idsOf("basics"), ...idsOf("colors"), ...idsOf(id)]);
    // A mini-pack is bought right after the intro. The rest can wait for more of the first words.
    const met = sold.includes(id) ? new Set([...introWords, ...idsOf(id)]) : owned;
    const reach = sentencesWithinReach(sentences, lexicon, { met, owned });
    const used = reach.flatMap(({ words }) => Object.values(words).map((word) => lexicon[word]!.wordId));
    expect(reach.filter(({ words }) => Object.values(words).some((word) => idsOf(id).includes(lexicon[word]!.wordId!))).length).toBeGreaterThanOrEqual(stopsPerExpedition);
    for (const word of idsOf(id)) expect(used, `${id} needs a sentence with ${word}`).toContain(word);
  }
});

test("every Linguist's Tip is about a word in a pack, with its italics closed", () => {
  const ids = new Set(Object.values(packs).flatMap(({ words }) => words.map(({ id }) => id)));
  for (const [id, tip] of Object.entries(tips)) {
    expect(ids).toContain(id);
    expect(tip.split("*").length % 2, id).toBe(1);
  }
});

test("every pack is complete", () => {
  for (const pack of Object.values(packs)) {
    const unique = (values: string[]) => expect(new Set(values).size).toBe(values.length);
    unique(pack.words.map(({ id }) => id));
    unique(pack.words.map(({ english }) => english.toLowerCase()));
    unique(pack.words.map(({ translations }) => translations.es!.word));
    for (const { id, emoji, tags } of pack.words) {
      expect(new Set(tags).size, `${id} has five tags`).toBe(5);
      if (emoji) expect(pictureFor(emoji), `${id} has a bundled picture`).toBeTruthy();
    }
    expect(pictureFor(pack.emoji)).toBeTruthy();
  }
});

test("the shop's packs have the iOS app's words, borrowed ones last", () => {
  const ids = (id: string) => packs[id]!.words.map((word) => word.id).join(" ");
  expect(ids("sampler_hyrax")).toBe("hyrax rock sun leaf brown fig");
  expect(ids("sampler_octopus")).toBe("octopus sea moon star purple fish_food");
  expect(ids("oz")).toBe(
    "tornado rainbow witch broom scarecrow shoe wizard courage farm dog lion house",
  );
});

test("every pack in the shop exists", () => {
  for (const id of shopPackIds) expect(packs[id]).toBeDefined();
});

test("every item has a name", () => {
  expect(Object.keys(ui.shop.items)).toEqual(items.map(({ id }) => id));
});

test("every creature has ten facts", () => {
  for (const id of Object.keys(creatures) as (keyof typeof creatures)[]) {
    expect(facts[id]).toHaveLength(10);
  }
});
