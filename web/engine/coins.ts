import { coinsPerFill, coinsPerMastery, fullFrom, masteredLevel } from "./constants";

/**
 * Coins earned, or spent if the amount is negative. The balance is always the sum of these, as in the iOS app.
 * An entry with a key counts once however often it is recorded, so a word's
 * mastery reward is never paid twice and nothing is charged for twice.
 */
export interface CoinEntry {
  amount: number;
  reason: "fill-up" | "mastery" | "item" | "pack" | "friend" | "expedition" | "motherlode";
  key?: string;
  date: number;
}

export function balance(entries: readonly CoinEntry[]): number {
  const seen = new Set<string>();
  let total = 0;
  for (const { amount, key } of entries) {
    if (key !== undefined) {
      if (seen.has(key)) continue;
      seen.add(key);
    }
    total += amount;
  }
  return total;
}

/** Paid when a snack takes the creature from below full to full. */
export function coinsForFeeding(before: number, after: number): number {
  return before < fullFrom && after >= fullFrom ? coinsPerFill : 0;
}

export const masteryKey = (language: string, wordId: string) => `mastery.${language}.${wordId}`;

/** Paid the first time a word is mastered. */
export function coinsForMastery(
  levelBefore: number,
  levelAfter: number,
  key: string,
  entries: readonly CoinEntry[],
): number {
  const crossed = levelBefore < masteredLevel && levelAfter >= masteredLevel;
  return crossed && !entries.some((entry) => entry.key === key) ? coinsPerMastery : 0;
}
