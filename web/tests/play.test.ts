import { expect, test } from "vitest";
import { balance, coinsForFeeding } from "../engine/coins";
import { beginRound, coinCount, finishRound, type Game, newGame, playAnswer, setPronouns, switchCreature } from "../engine/play";
import { seededRandom } from "../engine/random";
import { switchPack } from "../engine/shop";
import { satiationAt } from "../engine/satiation";
import { currentQuestion, nextQuestion } from "../engine/round";
import { basics, colours, greetings, hours, introWordIds, noon, state } from "./support";

const random = seededRandom(1);

function playPerfectRound(start: Game, words = greetings) {
  let game = start;
  let round = beginRound(game, words, noon, random);
  const results = [];
  for (let question; (question = currentQuestion(round)); round = nextQuestion(round)) {
    const played = playAnswer(game, round, question.word, words, noon, random);
    ({ game, round } = played);
    results.push(played.result);
  }
  return { game: finishRound(game), results };
}

/** Past the tutorial. */
const settled: Game = { ...newGame("hyrax", "Hop", noon), tutorial: null };

test("a round of cognates and a round of colours teach the intro's nine words, fill Hop and pay 10 coins once", () => {
  const { game: once } = playPerfectRound(newGame("hyrax", "Hop", noon), basics);
  expect(once.creature.satiation).toBe(75);
  expect(Object.keys(once.progress.es!)).toHaveLength(6);

  const { game } = playPerfectRound(switchPack(once, "colors"), colours);
  expect(game.creature.satiation).toBe(100);
  expect(coinCount(game)).toBe(10);
  expect(game).toMatchObject({ roundsPlayed: 2, streak: { days: 1 } });
  expect(new Set(Object.keys(game.progress.es!))).toEqual(
    new Set(introWordIds),
  );
});

test("a full Hop only practises", () => {
  const start = settled;
  const full = { ...start, creature: { ...start.creature, satiation: 90 } };
  const { game, results } = playPerfectRound(full);
  expect(results.every((result) => !result.ate && result.fillCoins === 0)).toBe(true);
  expect(game.creature).toEqual(full.creature);
  expect(game.streak.days).toBe(1);
});

test("mastering a word pays 5 coins, only ever once", () => {
  const progress = Object.fromEntries(greetings.map(({ id }) => [id, state({ level: 3 })]));
  const once = playPerfectRound({ ...settled, progress: { es: progress } }).game;
  expect(coinCount(once)).toBe(6 * 5);

  // Forgotten and learned again.
  const forgotten = { ...once, progress: { es: progress } };
  const again = playPerfectRound(forgotten).game;
  const paid = again.coins.filter(({ reason }) => reason === "mastery").map(({ key }) => key);
  expect(new Set(paid).size).toBe(paid.length);
});

test("coins for a fill-up need a climb from below 90", () => {
  expect(coinsForFeeding(80, 90)).toBe(10);
  expect(coinsForFeeding(90, 100)).toBe(0);
  expect(coinsForFeeding(70, 80)).toBe(0);
});

test("the ledger counts a keyed entry once", () => {
  const fill = { amount: 10, reason: "fill-up", date: noon } as const;
  const mastery = { amount: 5, reason: "mastery", key: "mastery.es.hello", date: noon } as const;
  expect(balance([fill, fill, mastery, mastery])).toBe(25);
});

test("each creature keeps its own satiation, paused while it isn't out", () => {
  const start = {
    ...newGame("hyrax", "Hop", noon),
    resting: { octopus: { name: "Oli", pronouns: "she" as const, look: {}, satiation: 100 } },
    snacksEaten: 3,
  };
  const withOli = switchCreature(start, "octopus", hours(1));
  expect(withOli.creature).toEqual({
    species: "octopus",
    name: "Oli",
    pronouns: "she",
    look: {},
    satiation: 100,
    fedAt: hours(1),
  });
  expect(withOli.snacksEaten).toBe(3);

  const hopAtSwitch = satiationAt(start.creature, hours(1));
  const back = switchCreature(withOli, "hyrax", hours(7));
  expect(back.creature).toMatchObject({ species: "hyrax", satiation: hopAtSwitch, fedAt: hours(7) });
  expect(back.resting).toEqual({ octopus: { name: "Oli", pronouns: "she", look: {}, satiation: expect.closeTo(50) } });
  expect(switchCreature(back, "hyrax", hours(9))).toBe(back);
});

test("pronouns can change for a creature that's out or at home", () => {
  const start: Game = {
    ...settled,
    resting: { octopus: { name: "Oli", pronouns: "she", look: {}, satiation: 100 } },
  };
  const game = setPronouns(setPronouns(start, "hyrax", "he"), "octopus", "it");
  expect(game.creature).toEqual({ ...start.creature, pronouns: "he" });
  expect(game.resting.octopus).toEqual({ ...start.resting.octopus, pronouns: "it" });
  expect(setPronouns(game, "kangaroo", "he")).toBe(game);
});
