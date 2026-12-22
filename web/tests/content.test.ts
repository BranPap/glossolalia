import { expect, test } from "vitest";
import { creatures, facts, packs, pictureFor } from "../content";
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

test("every creature has ten facts", () => {
  for (const id of Object.keys(creatures) as (keyof typeof creatures)[]) {
    expect(facts[id]).toHaveLength(10);
  }
});
