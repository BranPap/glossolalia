import { expect, test } from "vitest";
import { creatures, facts, packs, pictureFor, speciesIds, starterPackFor, ui } from "../content";
import { items } from "../engine/shop";
import { basics } from "./support";

test("Basics is the iOS app's twelve greetings and courtesies", () => {
  expect(basics.map(({ id }) => id)).toEqual([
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
    "tornado rainbow farm witch broom scarecrow shoe wizard courage dog lion house",
  );
});

test("every creature has a starter pack, and every item a name", () => {
  for (const species of speciesIds) expect(starterPackFor(species)).toBeDefined();
  expect(Object.keys(ui.shop.items)).toEqual(items.map(({ id }) => id));
});

test("every creature has ten facts", () => {
  for (const id of Object.keys(creatures) as (keyof typeof creatures)[]) {
    expect(facts[id]).toHaveLength(10);
  }
});
