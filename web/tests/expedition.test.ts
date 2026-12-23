import { execFileSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { backdrops } from "../art/scenes/Backdrops";
import { cast } from "../art/scenes/Cast";
import { paints } from "../art/scenes/paint";
import { canDraw, SceneArt } from "../art/scenes/SceneArt";
import { templates } from "../art/scenes/templates";
import { lexicon, musicExpedition } from "../content";
import {
  answerStop,
  type Expedition,
  outcomeOf,
  payForExpedition,
  startExpedition,
} from "../engine/expedition";
import { coinCount, newGame } from "../engine/play";
import { seededRandom } from "../engine/random";
import { readSave, toSave } from "../save/file";
import { noon, seeds } from "./support";

const start = (seed: number) => startExpedition(musicExpedition, lexicon, seededRandom(seed));

/** Answers each stop in turn, right or wrong, until the expedition ends. */
function play(expedition: Expedition, answers: readonly boolean[]): Expedition {
  return answers.reduce((current, isRight) => {
    const { answer, options } = current.stops[current.index]!;
    return answerStop(current, isRight ? answer : options.find((option) => option !== answer)!);
  }, expedition);
}

test("every stop's sentence, words and picture are complete", () => {
  expect(musicExpedition).toHaveLength(5);
  for (const { id, sentence, english, wrongEnglish, words, picture } of musicExpedition) {
    expect(new Set([english, ...wrongEnglish]).size, id).toBe(4);
    const forms = sentence.match(/\p{L}+/gu)!;
    for (const [form, word] of Object.entries(words)) {
      expect(forms, id).toContain(form);
      expect(lexicon, id).toHaveProperty(word);
    }
    expect(canDraw(picture), `${id} can be drawn`).toBe(true);

    // The picture shows what the sentence says, colours included.
    const parts = [...picture.who, picture.what, ...(picture.where ? [picture.where] : [])];
    const drawn = [picture.verb, ...parts.flatMap(({ id, colour }) => (colour ? [id, colour] : [id]))];
    expect(drawn.sort(), id).toEqual(Object.values(words).sort());
    for (const { colour } of parts) if (colour) expect(paints).toHaveProperty(colour);
  }
});

test("the stops match what the drafting script writes", () => {
  const script = execFileSync("node", ["scripts/scenes/make-sentences.mjs"], { encoding: "utf8" });
  const drafts = JSON.parse(script) as { id: string }[];
  for (const { wrongEnglish: _, ...stop } of musicExpedition) {
    expect(drafts.find(({ id }) => id === stop.id)).toMatchObject(stop);
  }
});

test("every character, colour, thing and backdrop fits every verb's template", () => {
  const colours = [undefined, ...Object.keys(paints)];
  for (const [verb, { things, maxCharacters }] of Object.entries(templates)) {
    for (const thing of Object.keys(things)) {
      for (const place of Object.keys(backdrops)) {
        for (const [i, id] of Object.keys(cast).entries()) {
          for (const colour of colours) {
            const others = Object.keys(cast).filter((other) => other !== id);
            const picture = {
              who: [{ id, colour }, { id: others[i % others.length]! }].slice(0, maxCharacters),
              verb,
              what: { id: thing, colour },
              where: { id: place, colour },
            };
            expect(canDraw(picture)).toBe(true);
            const drawing = renderToStaticMarkup(createElement(SceneArt, { picture }));
            expect(drawing).not.toMatch(/NaN|undefined/);
          }
        }
      }
    }
  }
});

test("a stop asks for one word or the whole sentence, with four different options", () => {
  const stops = seeds(40).flatMap((seed) => start(seed).stops);
  for (const { scene, asked, answer, options } of stops) {
    expect(new Set(options).size).toBe(4);
    expect(options).toContain(answer);
    if (!asked) {
      expect(answer).toBe(scene.english);
      continue;
    }
    expect(scene.words[asked.form]).toBe(asked.id);
    const kinds = options.map(
      (option) => Object.values(lexicon).find(({ english }) => english === option)!.kind,
    );
    expect(new Set(kinds).size).toBe(1);
  }
  const wordStops = stops.filter(({ asked }) => asked).length / stops.length;
  expect(wordStops).toBeGreaterThan(0.35);
  expect(wordStops).toBeLessThan(0.65);
});

test("a miss is a strike and moves on, and two strikes can still win", () => {
  const partway = play(start(1), [false, true, false, true]);
  expect(partway).toMatchObject({ index: 4, strikes: 2 });
  expect(outcomeOf(partway)).toBeNull();
  expect(outcomeOf(play(partway, [true]))).toBe("won");
});

test("the third strike loses, even at the last stop", () => {
  expect(outcomeOf(play(start(1), [false, false, false]))).toBe("lost");
  expect(outcomeOf(play(start(1), [false, true, false, true, false]))).toBe("lost");
});

test("winning pays 5 coins every time, and the save still loads", () => {
  const game = payForExpedition(payForExpedition(newGame("hyrax", "Hop", noon), noon), noon);
  expect(coinCount(game)).toBe(10);
  expect(readSave(JSON.parse(JSON.stringify(toSave(game))))).toEqual({ ok: true, game });
});
