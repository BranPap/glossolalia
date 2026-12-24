import type { Lexicon, SceneSentence } from "./expedition";

// Scrying lists every sentence in the game, also those with words the player hasn't met.

/** Lowercase and without accents, so "dragon" finds "dragón". */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const wordsOf = (text: string) => fold(text).match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * The sentences that have every word of the search, in either language and in any form: both
 * "observar" and "observa" find each sentence with a form of "observar". The start of a word
 * is enough.
 */
export function searchSentences(
  sentences: readonly SceneSentence[],
  lexicon: Lexicon,
  search: string,
): readonly SceneSentence[] {
  const wanted = wordsOf(search).map((typed) => ({ typed, lemmas: lemmasOf(typed, sentences) }));
  if (wanted.length === 0) return sentences;
  return sentences.filter(({ sentence, english, words }) => {
    const lemmas = Object.values(words);
    const findable = [sentence, english, ...lemmas, ...lemmas.map((id) => lexicon[id]!.english)];
    const found = findable.flatMap(wordsOf);
    return wanted.every(
      ({ typed, lemmas: sought }) =>
        found.some((word) => word.startsWith(typed)) || lemmas.some((id) => sought.has(id)),
    );
  });
}

/** The dictionary words that `typed` is a form of, as "roja" is of "rojo". */
const lemmasOf = (typed: string, sentences: readonly SceneSentence[]) =>
  new Set(
    sentences.flatMap(({ words }) =>
      Object.entries(words).flatMap(([form, id]) => (fold(form) === typed ? [id] : [])),
    ),
  );
