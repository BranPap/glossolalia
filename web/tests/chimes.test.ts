import { expect, test } from "vitest";
import { samplesFor } from "../sound/chimes";

test.each([
  ["right", 0.5],
  ["miss", 0.36],
  ["sparkle", 0.42],
] as const)("the %s chime is short, soft and starts and ends in silence", (cue, level) => {
  const samples = samplesFor(cue, 44_100);
  expect(samples.length / 44_100).toBeLessThan(0.7);
  expect(Math.max(...samples.map(Math.abs))).toBeCloseTo(level, 3);
  expect(Math.abs(samples[0]!)).toBeLessThan(0.01);
  expect(Math.abs(samples.at(-1)!)).toBeLessThan(0.01);
});
