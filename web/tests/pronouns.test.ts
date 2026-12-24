import { expect, test } from "vitest";
import { creatures, fill, fillFor, snackOf, speciesIds, ui } from "../content";
import { type Pronouns, pronounSets } from "../engine/pronouns";

const line = "{They} {is|are} in {their} den by {themself}. {They} {wakes|wake}, so feed {them}: it's {theirs}.";

test.each<[Pronouns, string]>([
  ["she", "She is in her den by herself. She wakes, so feed her: it's hers."],
  ["he", "He is in his den by himself. He wakes, so feed him: it's his."],
  ["they", "They are in their den by themself. They wake, so feed them: it's theirs."],
  ["it", "It is in its den by itself. It wakes, so feed it: it's its."],
])("a line about a creature uses its pronouns: %s", (pronouns, expected) => {
  expect(fillFor({ name: "Hop", pronouns }, line)).toBe(expected);
});

test("captions and blurbs have nothing left to fill in", () => {
  for (const species of speciesIds) {
    const { blurb, awakeCaptions, asleepCaptions } = creatures[species];
    const { food } = snackOf(species);
    expect(fill(blurb, { food })).not.toMatch(/[{}]/);
    for (const pronouns of pronounSets) {
      for (const caption of [...awakeCaptions, ...asleepCaptions]) {
        expect(fillFor({ name: "Hop", pronouns }, caption, { food })).not.toMatch(/[{}]/);
      }
    }
  }
});

test("a hungry creature wakes with its own pronouns", () => {
  const woken = (pronouns: Pronouns) => fillFor({ name: "Hop", pronouns }, ui.moods.wokenByHunger);
  expect(woken("she")).toBe("Hop's stomach started rumbling and she woke up!");
  expect(woken("they")).toBe("Hop's stomach started rumbling and they woke up!");
});

test("a name can't add words to a line", () => {
  expect(fillFor({ name: "{they}", pronouns: "she" }, "{name} ate")).toBe("{they} ate");
  expect(fill("{name}", { name: "{a|b}" })).toBe("{a|b}");
});
