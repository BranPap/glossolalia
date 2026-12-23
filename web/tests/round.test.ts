import { describe, expect, test } from "vitest";
import { DAY, HOUR, MINUTE } from "../engine/constants";
import { normalize, pickOptions, similarity, spellingSimilarity } from "../engine/options";
import { seededRandom } from "../engine/random";
import type { Progress } from "../engine/repetition";
import {
  answerQuestion,
  buildRound,
  currentQuestion,
  nextQuestion,
  type Question,
  reviewDirection,
  type Round,
  startRound,
} from "../engine/round";
import type { Word } from "../engine/words";
import { greetings, noon, seeds, state, word } from "./support";

const build = (progress: Progress, seed: number) =>
  buildRound(greetings, progress, noon, seededRandom(seed));
const ofKind = (round: readonly Question[], kind: Question["kind"]) =>
  round.filter((question) => question.kind === kind);
const ids = (words: readonly Word[]) => words.map(({ id }) => id);

describe("building a round", () => {
  test("the first round meets four new words in order and asks two of them again", () => {
    for (const seed of seeds(50)) {
      const round = build({}, seed);
      expect(round).toHaveLength(6);
      const firsts = ofKind(round, "newWord");
      expect(firsts.map((q) => q.word)).toEqual(greetings.slice(0, 4));
      expect(firsts.every((q) => q.direction === "meaningFirst")).toBe(true);
      const seconds = ofKind(round, "newWordSecond");
      expect(seconds).toHaveLength(2);
      for (const second of seconds) {
        expect(second.direction).toBe("englishFirst");
        const first = firsts.find((q) => q.word === second.word)!;
        expect(round.indexOf(first)).toBeLessThan(round.indexOf(second));
      }
    }
  });

  test("promised new words are met even when every other word is due", () => {
    const met = greetings.slice(0, 5);
    const progress = Object.fromEntries(met.map(({ id }) => [id, state()]));
    for (const seed of seeds(20)) {
      const round = buildRound(greetings, progress, noon, seededRandom(seed), 5);
      expect(round).toHaveLength(6);
      expect(ofKind(round, "newWord").map((q) => q.word)).toEqual(greetings.slice(5, 10));
    }
  });

  test("due words come back, with three new words once six are met", () => {
    const progress = Object.fromEntries(
      greetings
        .slice(0, 8)
        .map(({ id }, i) => [
          id,
          state({ level: 2, due: i < 2 ? noon - (i + 1) * MINUTE : noon + DAY }),
        ]),
    );
    const round = build(progress, 3);
    expect(round).toHaveLength(6);
    expect(new Set(ofKind(round, "review").map((q) => q.word))).toEqual(
      new Set(greetings.slice(0, 2)),
    );
    expect(ofKind(round, "newWord").map((q) => q.word)).toEqual(greetings.slice(8, 11));
    expect(ofKind(round, "newWordSecond")).toHaveLength(1);
  });

  test("the longest overdue words come first when more than six are due", () => {
    const progress = Object.fromEntries(
      greetings.map(({ id }, i) => [id, state({ due: noon - i * HOUR })]),
    );
    expect(new Set(build(progress, 1).map((q) => q.word))).toEqual(new Set(greetings.slice(-6)));
  });

  test("with nothing new or due, the least recently seen words fill the round", () => {
    const progress = Object.fromEntries(
      greetings.map(({ id }, i) => [
        id,
        state({ level: 3, due: noon + DAY, lastSeen: noon + (i - 100) * MINUTE }),
      ]),
    );
    const round = build(progress, 11);
    expect(ofKind(round, "filler")).toHaveLength(6);
    expect(new Set(round.map((q) => q.word))).toEqual(new Set(greetings.slice(0, 6)));
  });

  test("the question direction depends on the level and on having a picture", () => {
    const seen = (level: number, hasPicture: boolean) =>
      new Set(seeds(60).map((seed) => reviewDirection(level, hasPicture, seededRandom(seed))));
    expect(seen(1, true)).toEqual(new Set(["meaningFirst"]));
    expect(seen(3, false)).toEqual(new Set(["meaningFirst", "englishFirst"]));
    expect(seen(2, true)).toEqual(new Set(["meaningFirst", "englishFirst", "pictureFirst"]));
  });
});

describe("choosing wrong answers", () => {
  const hello = greetings.find(({ id }) => id === "hello")!;

  test("there are always four different meanings and words, the answer included", () => {
    for (const seed of seeds(30)) {
      for (const question of build({}, seed)) {
        expect(question.options).toContain(question.word);
        expect(new Set(question.options.map((o) => o.english)).size).toBe(4);
        expect(new Set(question.options.map((o) => o.word)).size).toBe(4);
      }
    }
  });

  test("picture questions offer only words with a picture of their own", () => {
    for (const seed of seeds(60)) {
      const options = pickOptions(hello, greetings, seededRandom(seed), { byPicture: true });
      expect(options).toHaveLength(4);
      expect(options.every(({ emoji }) => emoji)).toBe(true);
    }
  });

  test("picture questions use other words when too few have a picture", () => {
    const few = greetings.filter(({ id, emoji }) => !emoji || ["hello", "yes", "no"].includes(id));
    const options = pickOptions(hello, few, seededRandom(7), { byPicture: true });
    expect(options).toHaveLength(4);
    expect(ids(options)).toEqual(expect.arrayContaining(["hello", "yes", "no"]));
  });

  test("picture questions leave out look-alike pictures", () => {
    const wizard = word("wizard", { emoji: "🧙" });
    const others = ["🧙‍♀️", "🐶", "🐱", "🦁"].map((emoji) => word(emoji, { emoji }));
    for (const seed of seeds(20)) {
      const options = pickOptions(wizard, others, seededRandom(seed), { byPicture: true });
      expect(ids(options)).not.toContain("🧙‍♀️");
    }
  });

  test("spelling sets articles and accents aside", () => {
    expect(normalize("Το Ξίδι")).toBe("ξιδι");
    expect(normalize("el")).toBe("el");
    expect(spellingSimilarity("koira", "koira")).toBeCloseTo(1);
    expect(spellingSimilarity("el perro", "la pera")).toBeGreaterThan(
      spellingSimilarity("el perro", "el gato"),
    );
  });

  test("confusable words turn up more often, but everything has a chance", () => {
    const vinegar = word("vinagre", { tags: ["food", "liquid", "kitchen"] });
    const water = word("vino", { tags: ["drink", "liquid", "food"] });
    const tree = word("árbol", { tags: ["nature", "plant"] });
    expect(similarity(vinegar, water)).toBeGreaterThan(similarity(vinegar, tree));

    const rest = ["bosque", "monte", "calle", "torre", "puente"].map((id) => word(id));
    const count = { water: 0, tree: 0 };
    for (const seed of seeds(300)) {
      const options = pickOptions(vinegar, [water, tree, ...rest], seededRandom(seed));
      if (options.includes(water)) count.water++;
      if (options.includes(tree)) count.tree++;
    }
    expect(count.water).toBeGreaterThan(count.tree * 1.5);
    expect(count.tree).toBeGreaterThan(0);
  });
});

describe("playing a round", () => {
  const random = seededRandom(5);

  /** Answers the current question and moves on. */
  function play(round: Round, progress: Progress, isRight: boolean) {
    const question = currentQuestion(round)!;
    const choice = isRight
      ? question.word
      : question.options.find((option) => option !== question.word)!;
    const answer = answerQuestion(round, progress, choice, greetings, noon, random);
    return { ...answer, choice, question, round: nextQuestion(answer.round) };
  }

  test("a missed word comes back once, with the wrong answer among the options", () => {
    for (const seed of seeds(10)) {
      const start = startRound(greetings, {}, false, noon, seededRandom(seed));
      const missed = play(start, {}, false);
      expect(missed.outcome).toEqual({ correct: false, snack: 0, comesBack: true });
      expect(missed.round.questions).toHaveLength(7);
      const retry = missed.round.questions.at(-1)!;
      expect(retry).toMatchObject({ kind: "retry", word: missed.question.word });
      expect(retry.options).toContain(missed.choice);
      expect(retry.options).toContain(retry.word);
    }
  });

  test("missing everything adds one second try per word", () => {
    let round = startRound(greetings, {}, false, noon, seededRandom(9));
    let progress: Progress = {};
    while (currentQuestion(round)) ({ round, progress } = play(round, progress, false));
    expect(round.questions).toHaveLength(6 + 4);
    expect(round.right).toBe(0);
  });

  test("snacks are 10, or 5 on a second try", () => {
    let { round, progress } = play(
      startRound(greetings, {}, false, noon, seededRandom(1)),
      {},
      false,
    );
    const snacks: number[] = [];
    while (currentQuestion(round)) {
      const played = play(round, progress, true);
      ({ round, progress } = played);
      snacks.push(played.outcome.snack);
    }
    expect(snacks).toEqual([10, 10, 10, 10, 10, 5]);
  });

  test("practice earns no snacks but still counts", () => {
    const played = play(startRound(greetings, {}, true, noon, seededRandom(1)), {}, true);
    expect(played.outcome.snack).toBe(0);
    expect(played.progress[played.question.word.id]!.level).toBe(1);
  });
});
