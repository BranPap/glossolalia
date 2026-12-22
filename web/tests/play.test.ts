import { expect, test } from "vitest";
import { balance, coinsForFeeding } from "../engine/coins";
import { beginRound, coinCount, finishRound, type Game, newGame, playAnswer, switchCreature } from "../engine/play";
import { seededRandom } from "../engine/random";
import { satiationAt } from "../engine/satiation";
import { currentQuestion, nextQuestion } from "../engine/round";
import { basics, hours, noon, state } from "./support";

const random = seededRandom(1);

function playPerfectRound(start: Game) {
  let game = start;
  let round = beginRound(game, basics, noon, random);
  const results = [];
  for (let question; (question = currentQuestion(round)); round = nextQuestion(round)) {
    const played = playAnswer(game, round, question.word, basics, noon, random);
    ({ game, round } = played);
    results.push(played.result);
  }
  return { game: finishRound(game), results };
}

test("a perfect first round fills Hop and pays 10 coins once", () => {
  const { game, results } = playPerfectRound(newGame("hyrax", "Hop", noon));
  expect(game.creature.satiation).toBe(100);
  expect(results.map((result) => result.fillCoins)).toEqual([0, 0, 0, 0, 10, 0]);
  expect(coinCount(game)).toBe(10);
  expect(game).toMatchObject({ snacksEaten: 6, roundsPlayed: 1, streak: { days: 1 } });
  expect(Object.keys(game.progress.es!)).toHaveLength(4);
});

test("a full Hop only practises", () => {
  const start = newGame("hyrax", "Hop", noon);
  const full = { ...start, creature: { ...start.creature, satiation: 90 } };
  const { game, results } = playPerfectRound(full);
  expect(results.every((result) => !result.ate && result.fillCoins === 0)).toBe(true);
  expect(game.creature).toEqual(full.creature);
  expect(game.streak.days).toBe(1);
});

test("mastering a word pays 5 coins, only ever once", () => {
  const progress = Object.fromEntries(basics.map(({ id }) => [id, state({ level: 3 })]));
  const once = playPerfectRound({ ...newGame("hyrax", "Hop", noon), progress: { es: progress } }).game;
  expect(coinCount(once)).toBe(10 + 6 * 5);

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
    resting: { octopus: { name: "Oli", look: {}, satiation: 100 } },
    snacksEaten: 3,
  };
  const withOli = switchCreature(start, "octopus", hours(1));
  expect(withOli.creature).toEqual({
    species: "octopus",
    name: "Oli",
    look: {},
    satiation: 100,
    fedAt: hours(1),
  });
  expect(withOli.snacksEaten).toBe(3);

  const hopAtSwitch = satiationAt(start.creature, hours(1));
  const back = switchCreature(withOli, "hyrax", hours(7));
  expect(back.creature).toMatchObject({ species: "hyrax", satiation: hopAtSwitch, fedAt: hours(7) });
  expect(back.resting).toEqual({ octopus: { name: "Oli", look: {}, satiation: expect.closeTo(50) } });
  expect(switchCreature(back, "hyrax", hours(9))).toBe(back);
});
