import { captionInterval, fullFrom, hungryBelow, starvingBelow } from "./constants";

/** Resting moods. The screens add "eating" for a moment after each snack. */
export type Mood = "starving" | "hungry" | "sleeping" | "happy" | "content";

/** Local hours: start inclusive, end exclusive, wrapping past midnight. */
export interface SleepWindow {
  start: number;
  end: number;
}

export const sleepWindows = {
  hyrax: { start: 21, end: 6 },
  octopus: { start: 9, end: 15 }, // hunts by moonlight, naps at midday
  kangaroo: { start: 0, end: 8 }, // up late, then dozes in the treetops
} satisfies Record<string, SleepWindow>;

export type Species = keyof typeof sleepWindows;

export function isSleepTime({ start, end }: SleepWindow, at: number): boolean {
  const hour = new Date(at).getHours();
  return start <= end ? hour >= start && hour < end : hour >= start || hour < end;
}

/** Hunger is checked before sleep, so a hungry creature wakes up. */
export function moodAt(satiation: number, sleep: SleepWindow, at: number): Mood {
  if (satiation < starvingBelow) return "starving";
  if (satiation < hungryBelow) return "hungry";
  if (isSleepTime(sleep, at)) return "sleeping";
  return satiation >= fullFrom ? "happy" : "content";
}

export type Caption =
  | { kind: "starving" | "hungry" | "wokenByHunger" }
  | { kind: "asleep" | "awake"; index: number };

/**
 * Which line to show on the home scene. Awake and asleep lines turn over every
 * 20 minutes. `poolSize` is how many of each the creature has.
 */
export function captionAt(
  satiation: number,
  sleep: SleepWindow,
  at: number,
  poolSize: { awake: number; asleep: number },
): Caption {
  const mood = moodAt(satiation, sleep, at);
  if (mood === "starving") return { kind: mood };
  if (mood === "hungry") return { kind: isSleepTime(sleep, at) ? "wokenByHunger" : mood };
  const kind = mood === "sleeping" ? "asleep" : "awake";
  return { kind, index: Math.floor(at / captionInterval) % poolSize[kind] };
}
