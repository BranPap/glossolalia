import type { Lexicon, SceneSentence, Stop } from "./expedition";
import type { Foraging, ForagePrompt } from "./forage";
import type { Game } from "./play";
import { progressOf } from "./play";
import type { Direction, Question, QuestionKind, Round } from "./round";
import type { Word } from "./words";

// The learning history is one record for every answer the player gives, kept for good. The game
// doesn't read it yet: it's for showing players how they've done over the years, and for
// analysis. So it holds what can't be worked out later, and no text that repeats.

export interface AnswerRecord {
  /** When the answer was given. No two answers in a history share it. */
  time: number;
  /** Minutes the player's clock was ahead of UTC, to tell their mornings from their evenings. */
  utcOffset: number;
  /** When this round or expedition began. The same for all of its answers. */
  run: number;
  language: string;
  exercise: Direction | "sceneWord" | "sceneSentence" | "forage";
  /** Why it was asked; see `QuestionKind`. "stop" is a stop on an expedition, and "forage" is between regions. */
  kind: QuestionKind | "stop" | "forage";
  /** The creature was too full to eat, so it was a practice round. */
  practice: boolean;
  /** The word asked about, or null when the question was a whole sentence. */
  word: string | null;
  /** The word's level before this answer, or null if the player hadn't met it. */
  level: number | null;
  /** The `id` of a `SentenceRecord`, or null in feeding rounds. */
  sentence: string | null;
  /**
   * What was offered, in the order shown: word ids, or for a whole sentence, the `id`s of the
   * `SentenceRecord`s whose translations, or pictures when foraging, they were. Older answers have numbers
   * instead: 0 for the right translation and 1 to 3 for the wrong ones, as in `wrongEnglish`.
   */
  options: readonly string[] | readonly number[];
  /** Which option the player chose, counting from 0. */
  choice: number;
  correct: boolean;
  /** Milliseconds from seeing the question to answering it. */
  ms: number;
}

/**
 * A sentence as the player saw it, so their history still makes sense when the game's
 * sentences have changed.
 */
export interface SentenceRecord {
  /** The sentence's id in the game, then a mark that changes whenever its text does. */
  id: string;
  sentence: string;
  english: string;
  /** Only in older records, from when each sentence came with its own wrong translations. */
  wrongEnglish?: readonly string[];
  /** Word ids by how they appear in the sentence. Grammatical words are left out. */
  words: Readonly<Record<string, string>>;
}

export interface History {
  answers: readonly AnswerRecord[];
  sentences: readonly SentenceRecord[];
}

/** What one answer adds to the history. */
export interface HistoryEntry {
  answer: AnswerRecord;
  /** The sentence asked about and any others whose translations were offered. */
  sentences: readonly SentenceRecord[];
}

/** When the round or expedition began, when the answer came, and how long it took. */
export interface Timing {
  run: number;
  at: number;
  ms: number;
}

const timed = ({ run, at, ms }: Timing) => ({
  time: at,
  utcOffset: 0 - new Date(at).getTimezoneOffset(),
  run,
  ms: Math.max(0, Math.round(ms)),
});

/** `game` and `round` as they were before the answer. */
export function recordFeeding(
  game: Game,
  round: Round,
  { word, direction, kind, options }: Question,
  choice: Word,
  timing: Timing,
): HistoryEntry {
  return {
    answer: {
      ...timed(timing),
      language: game.language,
      exercise: direction,
      kind,
      practice: round.isPractice,
      word: word.id,
      level: progressOf(game)[word.id]?.level ?? null,
      sentence: null,
      options: options.map(({ id }) => id),
      choice: options.findIndex(({ id }) => id === choice.id),
      correct: choice.id === word.id,
    },
    sentences: [],
  };
}

/** A dictionary word's id in the history: the one its progress is under, if a pack teaches it. */
export const historyId = (lexicon: Lexicon, word: string) => lexicon[word]!.wordId ?? word;

export function recordStop(
  game: Game,
  { scene, asked, answer, options, offered }: Stop,
  choice: string,
  lexicon: Lexicon,
  timing: Timing,
): HistoryEntry {
  const sentence = sentenceRecord(scene, lexicon);
  const word = asked && historyId(lexicon, asked.id);

  // Options are English. Within one kind of word, no two dictionary words share theirs.
  const wordFor = (english: string) =>
    Object.keys(lexicon).find(
      (id) => lexicon[id]!.english === english && lexicon[id]!.kind === lexicon[asked!.id]!.kind,
    )!;
  return {
    answer: {
      ...timed(timing),
      language: game.language,
      exercise: asked ? "sceneWord" : "sceneSentence",
      kind: "stop",
      practice: false,
      word,
      level: word === null ? null : (progressOf(game)[word]?.level ?? null),
      sentence: sentence.id,
      options: asked
        ? options.map((english) => historyId(lexicon, wordFor(english)))
        : offered.map((each) => sentenceRecord(each, lexicon).id),
      choice: options.indexOf(choice),
      correct: choice === answer,
    },
    sentences: asked ? [sentence] : offered.map((each) => sentenceRecord(each, lexicon)),
  };
}

export function recordForaging(
  game: Game,
  { prompt, options }: Foraging,
  choice: ForagePrompt,
  lexicon: Lexicon,
  timing: Timing,
): HistoryEntry {
  const sentences = options.map((each) => sentenceRecord(each, lexicon));
  return {
    answer: {
      ...timed(timing),
      language: game.language,
      exercise: "forage",
      kind: "forage",
      practice: false,
      word: null,
      level: null,
      sentence: sentences[options.indexOf(prompt)]!.id,
      options: sentences.map(({ id }) => id),
      choice: options.indexOf(choice),
      correct: choice === prompt,
    },
    sentences,
  };
}

function sentenceRecord(scene: Pick<SceneSentence, "id" | "sentence" | "english" | "words">, lexicon: Lexicon): SentenceRecord {
  const { id, sentence, english } = scene;
  const words = Object.fromEntries(
    Object.entries(scene.words).map(([form, word]) => [form, historyId(lexicon, word)]),
  );
  const mark = shortHash(JSON.stringify([sentence, english, words]));
  return { id: `${id}.${mark}`, sentence, english, words };
}

/** FNV-1a, 32 bits: up to seven letters and digits. */
function shortHash(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return (hash >>> 0).toString(36);
}
