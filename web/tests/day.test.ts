import { describe, expect, test } from "vitest";
import { exclaim, greetingId } from "../engine/greeting";
import { captionAt, isSleepTime, moodAt, sleepWindows } from "../engine/mood";
import { displayedStreak, recordPlay } from "../engine/streak";
import { hours, noon } from "./support";

const sleep = sleepWindows.hyrax;
const midnight = hours(12);

describe("mood", () => {
  test("follows satiation while Hop is awake", () => {
    expect(moodAt(5, sleep, noon)).toBe("starving");
    expect(moodAt(45, sleep, noon)).toBe("hungry");
    expect(moodAt(75, sleep, noon)).toBe("content");
    expect(moodAt(95, sleep, noon)).toBe("happy");
  });

  test("Hop sleeps from 9 pm to 6 am", () => {
    const asleep = Array.from({ length: 24 }, (_, hour) =>
      isSleepTime(sleep, Date.UTC(2026, 10, 15, hour)),
    );
    expect(asleep.flatMap((isAsleep, hour) => (isAsleep ? [hour] : []))).toEqual([
      0, 1, 2, 3, 4, 5, 21, 22, 23,
    ]);
    expect(moodAt(75, sleep, midnight)).toBe("sleeping");
  });

  test("Oli naps from 9 am to 3 pm", () => {
    const nap = sleepWindows.octopus;
    const at = (hour: number) => moodAt(75, nap, Date.UTC(2026, 10, 15, hour));
    expect([8, 9, 14, 15].map(at)).toEqual(["content", "sleeping", "sleeping", "content"]);
    expect(at(0)).toBe("content");
  });

  test("hunger wakes Hop, and a snack back to 60 settles Hop again", () => {
    expect(moodAt(59.9, sleep, midnight)).toBe("hungry");
    expect(moodAt(60, sleep, midnight)).toBe("sleeping");
  });

  test("the caption says why Hop is up, and turns over every 20 minutes", () => {
    const pools = { awake: 4, asleep: 4 };
    const caption = (satiation: number, at: number) => captionAt(satiation, sleep, at, pools);
    expect(caption(5, midnight)).toEqual({ kind: "starving" });
    expect(caption(45, midnight)).toEqual({ kind: "wokenByHunger" });
    expect(caption(45, noon)).toEqual({ kind: "hungry" });
    expect(caption(75, midnight).kind).toBe("asleep");
    const day = [0, 1, 2, 3, 4].map((third) => caption(75, hours(third / 3)));
    expect(new Set(day.slice(0, 4).map((c) => "index" in c && c.index)).size).toBe(4);
    expect(day[4]).toEqual(day[0]);
  });
});

describe("greeting", () => {
  const all = () => true;

  test("fits the time of day", () => {
    expect(greetingId(8, false, all)).toBe("good_morning");
    expect(greetingId(14, false, all)).toBe("hello");
    expect(greetingId(19, false, all)).toBe("good_evening");
    expect(greetingId(23, true, all)).toBe("good_night");
  });

  test("uses only words the player has met", () => {
    expect(greetingId(8, false, (id) => id === "hello")).toBe("hello");
    expect(greetingId(8, false, () => false)).toBeUndefined();
  });

  test("is an exclamation", () => {
    expect(exclaim("buenos días", "es")).toBe("¡Buenos días!");
    expect(exclaim("hei", "fi")).toBe("Hei!");
  });
});

describe("streak", () => {
  const none = { days: 0, lastDay: "" };

  test("grows once a day", () => {
    const first = recordPlay(none, noon);
    expect(first).toEqual({ days: 1, lastDay: "2026-11-15" });
    expect(recordPlay(first, hours(1))).toEqual(first);
    expect(recordPlay(first, hours(24))).toEqual({ days: 2, lastDay: "2026-11-16" });
  });

  test("starts again after a missed day", () => {
    const four = { days: 4, lastDay: "2026-11-15" };
    expect(displayedStreak(four, hours(24))).toBe(4);
    expect(displayedStreak(four, hours(48))).toBe(0);
    expect(recordPlay(four, hours(48)).days).toBe(1);
  });
});
