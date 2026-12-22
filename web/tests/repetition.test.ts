import { expect, test } from "vitest";
import { DAY, HOUR } from "../engine/constants";
import { isDue, isMastered, recordRight, recordWrong, summarize } from "../engine/repetition";
import { hours, noon, state } from "./support";

test("right answers climb the levels and wait longer each time", () => {
  let word = state();
  const waits = [4 * HOUR, DAY, 3 * DAY, 7 * DAY, 21 * DAY, 21 * DAY];
  waits.forEach((wait, i) => {
    word = recordRight(word, noon);
    expect(word.level).toBe(Math.min(i + 1, 5));
    expect(word.due).toBe(noon + wait);
  });
  expect(word.rightCount).toBe(6);
});

test("a miss drops a word to level 0, due now", () => {
  const missed = recordWrong(state({ level: 3, due: hours(72), lastSeen: hours(-1) }), noon);
  expect(missed).toEqual(state({ wrongCount: 1 }));
  expect(isDue(missed, noon)).toBe(true);
});

test("words count as mastered from level 4", () => {
  expect(isMastered(state({ level: 3 }))).toBe(false);
  expect(isMastered(state({ level: 4 }))).toBe(true);
});

test("the home counts cover only the current pack", () => {
  const words = ["dog", "cat", "bird"].map((id) => ({ id }));
  const progress = {
    dog: state({ level: 4, due: noon + DAY }),
    cat: state({ level: 1, due: noon - 60_000 }),
    hello: state({ level: 2 }),
  };
  expect(summarize(words, progress, noon)).toEqual({ total: 3, met: 2, mastered: 1, due: 1 });
});
