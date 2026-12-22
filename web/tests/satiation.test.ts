import { expect, test } from "vitest";
import { decayPerHour, HOUR } from "../engine/constants";
import { hoursAndMinutes } from "../engine/duration";
import { feed, isTooFull, satiationAt, timeUntilHungry } from "../engine/satiation";
import { hours, noon } from "./support";

const full = { satiation: 100, fedAt: noon };

test("a full creature gets hungry after 4.8 hours", () => {
  expect(satiationAt(full, hours(4.8))).toBeCloseTo(60);
  expect(timeUntilHungry(full, noon)).toBeCloseTo(4.8 * HOUR);
  expect(timeUntilHungry({ satiation: 50, fedAt: noon }, noon)).toBeNull();
});

test("satiation empties in 12 hours and never goes below 0", () => {
  expect(satiationAt(full, hours(12))).toBeCloseTo(0);
  expect(satiationAt(full, hours(30))).toBe(0);
});

test("feeding stops at 100", () => {
  const fed = feed({ satiation: 95, fedAt: noon }, 10, noon);
  expect(fed).toEqual({ satiation: 100, fedAt: noon, eaten: 5 });
});

test("feeding starts from satiation now, not the stored value", () => {
  const fed = feed({ satiation: 60, fedAt: noon }, 10, hours(2));
  expect(fed.satiation).toBeCloseTo(60 - 2 * decayPerHour + 10);
});

test("six snacks fill a new creature", () => {
  let fed = { satiation: 45, fedAt: noon };
  for (let i = 1; i <= 6; i++) fed = feed(fed, 10, noon + i * 10_000);
  expect(fed.satiation).toBe(100);
  expect(isTooFull(fed.satiation)).toBe(true);
});

test("waiting times are short and rounded up", () => {
  expect(hoursAndMinutes(4.8 * HOUR)).toBe("4h 48m");
  expect(hoursAndMinutes(2 * HOUR)).toBe("2h");
  expect(hoursAndMinutes(1)).toBe("1m");
});
