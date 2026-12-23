import { expect, test } from "vitest";
import { creatures, facts, lexicon, packs, pictureFor, shopPackIds, ui } from "../content";
import { items } from "../engine/shop";
import { basics, greetings } from "./support";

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

test("Basics is 25 words, all of them drawn in expeditions", () => {
  expect(basics).toHaveLength(25);
  const drawn = new Set(Object.values(lexicon).map(({ wordId }) => wordId));
  for (const { id } of basics) expect(drawn).toContain(id);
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

test("the alpha's shop has Basics and The Wizard of Oz", () => {
  expect(shopPackIds).toEqual(["basics", "oz"]);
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
