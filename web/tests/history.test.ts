import { expect, test } from "vitest";
import { lexicon, sentences } from "../content";
import type { Stop } from "../engine/expedition";
import { startExpedition } from "../engine/expedition";
import { type HistoryEntry, recordFeeding, recordStop } from "../engine/history";
import { beginRound, newGame } from "../engine/play";
import { seededRandom } from "../engine/random";
import { currentQuestion } from "../engine/round";
import { readSaveText, toSave } from "../save/file";
import { toHistoryFile } from "../save/history";
import { basics, noon, state } from "./support";

const game = { ...newGame("hyrax", "Hop", noon), progress: { es: { zombie: state({ level: 1 }) } } };
const timing = { run: noon, at: noon + 5000, ms: 1234.5 };

function feedingEntry(): HistoryEntry {
  const round = beginRound(game, basics, noon, seededRandom(1));
  const question = currentQuestion(round)!;
  return recordFeeding(game, round, question, question.options[2]!, timing);
}

/** The same scene asked both ways. */
function stopFor(kind: "word" | "sentence", scene = sentences[0]!): Stop {
  for (let seed = 1; ; seed++) {
    const stop = startExpedition([scene], sentences, lexicon, seededRandom(seed)).stops[0]!;
    if ((stop.asked !== null) === (kind === "word")) return stop;
  }
}

test("a feeding answer keeps the word, its level before, the options in order and the choice", () => {
  const round = beginRound(game, basics, noon, seededRandom(1));
  const question = currentQuestion(round)!;
  const wrong = question.options.find(({ id }) => id !== question.word.id)!;
  const { answer, sentences: named } = recordFeeding(game, round, question, wrong, timing);
  expect(named).toEqual([]);
  expect(answer).toEqual({
    time: noon + 5000,
    utcOffset: 0,
    run: noon,
    ms: 1235,
    language: "es",
    exercise: question.direction,
    kind: question.kind,
    practice: false,
    word: question.word.id,
    level: question.word.id === "zombie" ? 1 : null,
    sentence: null,
    options: question.options.map(({ id }) => id),
    choice: question.options.indexOf(wrong),
    correct: false,
  });
});

test("every sentence's questions can be recorded, and the right option is found again", () => {
  for (const scene of sentences) {
    const word = stopFor("word", scene);
    const asked = recordStop(game, word, word.answer, lexicon, timing).answer;
    expect(asked.correct).toBe(true);
    expect(asked.options[asked.choice]).toBe(asked.word);
    expect(new Set<string | number>(asked.options).size).toBe(4);
  }
  const whole = stopFor("sentence");
  const { answer, sentences: named } = recordStop(game, whole, whole.answer, lexicon, timing);
  expect(answer).toMatchObject({ exercise: "sceneSentence", word: null, level: null, correct: true });
  expect(answer.options).toEqual(named.map(({ id }) => id));
  expect(named.map(({ english }) => english)).toEqual(whole.options);
  expect(answer.options[answer.choice]).toBe(answer.sentence);
});

test("a rewritten sentence gets a new id in the history, even if the game reuses its id", () => {
  const stop = stopFor("sentence");
  const rewritten = { ...stop, scene: { ...stop.scene, sentence: "Otra frase" } };
  const idOf = (each: Stop) => recordStop(game, each, each.answer, lexicon, timing).answer.sentence;
  expect(idOf(stop)).toBe(idOf(stop));
  expect(idOf(rewritten)).not.toBe(idOf(stop));
});

const entries = [
  feedingEntry(),
  recordStop(game, stopFor("word"), stopFor("word").answer, lexicon, { ...timing, at: noon + 9000 }),
];
const history = {
  answers: entries.map(({ answer }) => answer),
  sentences: entries.flatMap((entry) => entry.sentences),
};
const copy = { ...toSave(game), history: toHistoryFile(history) };

test("a copy brings its learning history back exactly", () => {
  expect(readSaveText(JSON.stringify(copy))).toEqual({ ok: true, game, history });
});

test("a copy says what each word id means", () => {
  const ids = copy.history.words.map(({ id }) => id);
  for (const { options } of history.answers) expect(ids).toEqual(expect.arrayContaining([...options]));
  expect(copy.history.words).toContainEqual({ id: "piano", word: "el piano", english: "piano" });
});

test("a copy from before the history loads with an empty one", () => {
  const none = { answers: [], sentences: [] };
  expect(readSaveText(JSON.stringify(toSave(game)))).toEqual({ ok: true, game, history: none });
});

test("a copy from when each sentence had its own wrong translations still loads", () => {
  const [first] = history.answers;
  const older = {
    answers: [{ ...first!, exercise: "sceneSentence" as const, options: [2, 0, 1, 3], choice: 1 }],
    sentences: [{ id: "es-002.1", sentence: "A", english: "B", wrongEnglish: ["C", "D", "E"], words: {} }],
  };
  const text = JSON.stringify({ ...toSave(game), history: toHistoryFile(older) });
  expect(readSaveText(text)).toEqual({ ok: true, game, history: older });
});

const { answers } = copy.history;
test.each([
  ["no answers", { ...copy.history, answers: null }],
  ["a missing column", { ...copy.history, answers: { ...answers, word: undefined } }],
  ["a short column", { ...copy.history, answers: { ...answers, ms: [5] } }],
  ["a time that isn't one", { ...copy.history, answers: { ...answers, time: ["now", "then"] } }],
  ["a broken sentence", { ...copy.history, sentences: [{ id: "es-002" }] }],
])("a copy with a damaged history is refused: %s", (_, damaged) => {
  const text = JSON.stringify({ ...copy, history: damaged });
  expect(readSaveText(text)).toEqual({ ok: false, reason: "damaged" });
});
