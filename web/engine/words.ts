import type { Species } from "./mood";

export type Rarity = "common" | "rare" | "legendary";

/** A themed list of concepts, in the same shape as the iOS app's pack files. */
export interface Pack {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  rarity: Rarity;
  /** Overrides the price for its rarity. */
  price?: number;
  /** A starter pack: six words that come with this creature. */
  sampler?: Species;
  words: PackEntry[];
}

export interface PackEntry {
  id: string;
  english: string;
  emoji?: string;
  category: string;
  tags: string[];
  translations: Record<string, { word: string; reading?: string }>;
}

/** One concept in one language. `id` is the key progress is stored under. */
export interface Word {
  id: string;
  word: string;
  english: string;
  /** Empty when the word has no picture. */
  emoji: string;
  tags: readonly string[];
}

/** The pack's words in teaching order, skipping any without a translation. */
export function wordsIn(pack: Pack, language: string): Word[] {
  return pack.words.flatMap(({ id, english, emoji = "", tags, translations }) => {
    const translation = translations[language];
    return translation ? [{ id, word: translation.word, english, emoji, tags }] : [];
  });
}
