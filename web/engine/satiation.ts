import { decayPerHour, fullFrom, HOUR, hungryBelow, maxSatiation } from "./constants";

/**
 * Satiation is never ticked by a timer. It is worked out from the last stored
 * value and the time since, so it keeps falling while the page is closed.
 */
export interface Fed {
  satiation: number;
  fedAt: number;
}

export function satiationAt({ satiation, fedAt }: Fed, at: number): number {
  const value = satiation - ((at - fedAt) / HOUR) * decayPerHour;
  return Math.max(0, Math.min(maxSatiation, value));
}

/** `eaten` is how much went in: less than `amount` near the top, 0 when full. */
export function feed(fed: Fed, amount: number, at: number): Fed & { eaten: number } {
  const before = satiationAt(fed, at);
  const after = Math.min(maxSatiation, before + Math.max(0, amount));
  return { satiation: after, fedAt: at, eaten: after - before };
}

/** Milliseconds until the creature gets hungry, or null if it already is. */
export function timeUntilHungry(fed: Fed, at: number): number | null {
  const current = satiationAt(fed, at);
  return current > hungryBelow ? ((current - hungryBelow) / decayPerHour) * HOUR : null;
}

export const isTooFull = (satiation: number) => satiation >= fullFrom;
