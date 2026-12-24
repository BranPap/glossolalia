import { lexicon, packs } from "../content";
import { type AnswerRecord, type History, historyId, type SentenceRecord } from "../engine/history";
import { wordsIn } from "../engine/words";

// In a copy, the answers are a table with one list per column. That's about half the size of a
// list of records, and R's jsonlite and Python's pandas read it as a data frame.

type Columns = { [Name in keyof AnswerRecord]: AnswerRecord[Name][] };

export interface HistoryFile {
  answers: Columns;
  sentences: readonly SentenceRecord[];
  /** What each word id in the answers and sentences means. Only for whoever reads the file. */
  words: { id: string; word: string; english: string }[];
}

const isText = (value: unknown): value is string => typeof value === "string";
const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 0;
const isTime = (value: unknown) => isCount(value) && value <= 8.64e15;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isText);

/** Every column, with what its values must be. Exercises aren't checked against a list. */
const columnChecks: { [Name in keyof AnswerRecord]: (value: unknown) => boolean } = {
  time: isTime,
  utcOffset: Number.isSafeInteger,
  run: isTime,
  language: isText,
  exercise: isText,
  kind: isText,
  practice: (value) => typeof value === "boolean",
  word: (value) => value === null || isText(value),
  level: (value) => value === null || isCount(value),
  sentence: (value) => value === null || isText(value),
  options: (value) => isTextList(value) || (Array.isArray(value) && value.every(isCount)),
  choice: isCount,
  correct: (value) => typeof value === "boolean",
  ms: isCount,
};
const columnNames = Object.keys(columnChecks) as (keyof AnswerRecord)[];

export function toHistoryFile({ answers, sentences }: History): HistoryFile {
  const used = new Set([
    ...answers.flatMap(({ word, options }) => [word, ...options]),
    ...sentences.flatMap(({ words }) => Object.values(words)),
  ]);
  return {
    answers: Object.fromEntries(
      columnNames.map((name) => [name, answers.map((answer) => answer[name])]),
    ) as Columns,
    sentences,
    words: [...allWords()].filter(([id]) => used.has(id)).map(([id, word]) => ({ id, ...word })),
  };
}

/** Every word by its id in the history. Spanish is the only language so far. */
function allWords(): Map<string, { word: string; english: string }> {
  const fromScenes = Object.entries(lexicon).map(
    ([word, { english }]) => [historyId(lexicon, word), { word, english }] as const,
  );
  const fromPacks = Object.values(packs).flatMap((pack) =>
    wordsIn(pack, "es").map(({ id, word, english }) => [id, { word, english }] as const),
  );
  return new Map([...fromScenes, ...fromPacks]);
}

/** Checks the history in a copy, which anyone could have edited. Null if it's damaged. */
export function readHistory(value: unknown): History | null {
  if (!isRecord(value) || !isRecord(value.answers) || !Array.isArray(value.sentences)) return null;
  const columns = value.answers;
  const rowCount = Array.isArray(columns.time) ? columns.time.length : 0;
  const isSound = columnNames.every((name) => {
    const column = columns[name];
    return Array.isArray(column) && column.length === rowCount && column.every(columnChecks[name]);
  });
  if (!isSound || !value.sentences.every(isSentence)) return null;
  const answers = Array.from(
    { length: rowCount },
    (_, row) =>
      Object.fromEntries(
        columnNames.map((name) => [name, (columns as unknown as Columns)[name][row]]),
      ) as unknown as AnswerRecord,
  );
  return { answers, sentences: value.sentences };
}

const isSentence = (value: unknown): value is SentenceRecord =>
  isRecord(value) &&
  isText(value.id) &&
  isText(value.sentence) &&
  isText(value.english) &&
  (value.wrongEnglish === undefined || isTextList(value.wrongEnglish)) &&
  isRecord(value.words) &&
  Object.values(value.words).every(isText);
