import { beforeEach, expect, test, vi } from "vitest";
import { freePacks, introCognates, miniPackIds } from "../engine/constants";
import { packs } from "../content";
import { payForExpedition } from "../engine/expedition";
import { beginRound, coinCount, type Game, newGame, progressOf, switchCreature } from "../engine/play";
import { seededRandom } from "../engine/random";
import {
  addMotherlode,
  adoptFriend,
  buyPack,
  fullPackPrice,
  gCap,
  goldSparkles,
  packPrice,
  packsInShop,
  switchPack,
  toggled,
  wearLook,
} from "../engine/shop";
import { arePacksLocked, isParchmentLocked, markSeen, tutorialStep } from "../engine/tutorial";
import { canSetOut } from "../screens/expeditions";
import { readSave, toSave } from "../save/file";
import { ownedSections, roundWords } from "../screens/vocabulary";
import { introWordIds, noon, state } from "./support";

/** What the shop sells, so these tests don't change with the alpha's packs. */
const onSale = vi.hoisted(() => ({ ids: [] as string[] }));
vi.mock("../engine/constants", async (original) => ({
  ...(await original<typeof import("../engine/constants")>()),
  get shopPackIds() {
    return onSale.ids;
  },
}));
beforeEach(() => {
  onSale.ids = ["basics", "colors", "oz", "starter"];
});

const greetings = packs.starter!;
const oz = packs.oz!;

const fresh = newGame("hyrax", "Hop", noon);
const withCoins = (game: Game, amount: number): Game => ({
  ...game,
  coins: [...game.coins, { amount, reason: "fill-up", date: noon }],
});
const met = (count: number) => ({
  es: Object.fromEntries(introWordIds.slice(0, count).map((id) => [id, state()])),
});
/** Knows ten words and has won the first expedition, but earned nothing else. */
const home = payForExpedition({ ...fresh, progress: met(10) }, noon);
const capOn = toggled({}, gCap);
const adoptOli = (game: Game) => adoptFriend(game, "octopus", "Oli", "she", noon);
/** Past the tutorial, with 500 coins. */
const rich = addMotherlode({ ...fresh, tutorial: null }, noon);

test("ten words open the first expedition, and winning it opens the shop", () => {
  expect(tutorialStep(fresh)).toBe("feed");
  const ready = { ...withCoins(fresh, 10), progress: met(10) };
  expect(tutorialStep(ready)).toBe("expedition");
  expect(wearLook(ready, capOn, noon)).toBe(ready);
  expect(buyPack(ready, oz, noon)).toBe(ready);
  expect(adoptOli(ready)).toBe(ready);

  const won = payForExpedition(ready, noon);
  expect(tutorialStep(won)).toBe("starterPack");
  expect(wearLook(won, capOn, noon)).toBe(won); // the pack comes first
  const packed = buyPack(won, oz, noon);
  expect(tutorialStep(packed)).toBe("cap");
  const done = wearLook(packed, capOn, noon);
  expect(done.creature.look).toEqual({ hat: "hat.gcap" });
  expect(coinCount(done)).toBe(5);
  expect(done.packId).toBe("basics"); // the player switches when they like
  expect(tutorialStep(done)).toBe("switchPack");
  expect(switchPack(done, "oz").packId).toBe("oz");
  const switched = markSeen(done, "switchPack");
  expect(tutorialStep(switched)).toBe("parchment");
  expect(markSeen(switched, "parchment").tutorial).toBeNull();
});

test("the second lesson waits until the player switches to the colours", () => {
  // The first lesson comes first, even if it's left early.
  const early = { ...fresh, progress: met(introCognates.length - 1) };
  expect(tutorialStep(early)).toBe("feed");
  expect(switchPack(early, "colors")).toBe(early);

  const taught = { ...fresh, progress: met(introCognates.length) };
  expect(tutorialStep(taught)).toBe("swapPacks");
  const switched = switchPack(taught, "colors");
  expect(tutorialStep(switched)).toBe("feedMore");
  expect(tutorialStep({ ...switched, progress: met(9) })).toBe("feedMore");
  expect(tutorialStep(switchPack(switched, "basics"))).toBe("swapPacks");
});

test("a player who never filled Hop up can afford the pack, then feeds for the cap", () => {
  expect(tutorialStep(home)).toBe("starterPack");
  expect(tutorialStep(buyPack(home, oz, noon))).toBe("coins");
});

test("nothing else is for sale until both tutorial buys are made", () => {
  const game = addMotherlode(home, noon);
  expect(wearLook(game, toggled({}, goldSparkles), noon)).toBe(game);
  expect(wearLook(game, toggled(capOn, goldSparkles), noon)).toBe(game);
  expect(adoptOli(game)).toBe(game);
  const onePack = buyPack(game, oz, noon);
  expect(buyPack(onePack, greetings, noon)).toBe(onePack);

  const open = wearLook(onePack, capOn, noon);
  expect(buyPack(open, greetings, noon).ownedPacks).toContain("starter");
  expect(adoptOli(open).resting.octopus).toBeDefined();
});

test("with no pack to sell, the cap opens the shop, then the Parchment ends the tutorial", () => {
  onSale.ids = ["basics", "colors"];
  expect(tutorialStep(home)).toBe("cap");
  expect(adoptOli(addMotherlode(home, noon)).resting.octopus).toBeUndefined();
  const capped = wearLook(addMotherlode(home, noon), capOn, noon);
  expect(tutorialStep(capped)).toBe("parchment");
  expect(markSeen(capped, "parchment").tutorial).toBeNull();
  expect(adoptOli(capped).resting.octopus).toBeDefined();
});

test("a player who had the cap before the packs went isn't stuck", () => {
  onSale.ids = ["basics", "colors"];
  const capped = wearLook(home, capOn, noon);
  onSale.ids = ["basics", "colors", "oz"];
  expect(tutorialStep(capped)).toBe("coins");
  expect(tutorialStep(withCoins(capped, 5))).toBe("starterPack");
  onSale.ids = ["basics", "colors"];
  expect(tutorialStep(capped)).toBe("parchment");
});

test("packs lock again after the color lesson, until the tutorial is over", () => {
  onSale.ids = ["basics", "colors"];
  const ready: Game = { ...fresh, packId: "colors", progress: met(10) };
  expect(tutorialStep(ready)).toBe("expedition");
  const won = payForExpedition(ready, noon);
  const capped = wearLook(won, capOn, noon);
  for (const game of [ready, won, capped]) {
    expect(arePacksLocked(game)).toBe(true);
    expect(switchPack(game, "basics")).toBe(game);
  }
  const over = markSeen(capped, "parchment");
  expect(arePacksLocked(over)).toBe(false);
  expect(switchPack(over, "basics").packId).toBe("basics");
});

test("the Parchment stays shut until its step, and is open to anyone past the tutorial", () => {
  onSale.ids = ["basics", "colors"];
  for (const game of [fresh, { ...fresh, progress: met(10) }, home]) {
    expect(isParchmentLocked(game)).toBe(true);
  }
  const capped = wearLook(home, capOn, noon);
  expect(isParchmentLocked(capped)).toBe(false);
  expect(isParchmentLocked(markSeen(capped, "parchment"))).toBe(false);
  expect(isParchmentLocked(rich)).toBe(false);
});

test("the tutorial's first pack costs 5, whichever it is, and the next its full price", () => {
  expect([packPrice(oz, home), packPrice(greetings, home)]).toEqual([5, 5]);
  expect(packPrice(greetings, buyPack(home, oz, noon))).toBe(50);
  expect(packPrice(oz, rich)).toBe(150);
});

test("choosing a mini-pack merges the others into Rejected Vocab, for 10 coins once the cap is bought", () => {
  onSale.ids = ["basics", "colors", ...miniPackIds];
  const won = withCoins(home, 10);
  expect(packsInShop(won)).toEqual(onSale.ids);
  for (const chosen of miniPackIds) {
    const rejected = packs[`rejected_${chosen}`]!;
    expect(buyPack(won, rejected, noon)).toBe(won); // nothing is rejected yet
    const game = buyPack(won, packs[chosen]!, noon);
    expect(coinCount(game)).toBe(10);
    expect(packsInShop(game)).toEqual(["basics", "colors", chosen, rejected.id]);
    for (const other of miniPackIds) expect(buyPack(game, packs[other]!, noon)).toBe(game);
    expect(buyPack(game, rejected, noon)).toBe(game); // the cap comes first

    const capped = wearLook(game, capOn, noon);
    expect(coinCount(capped)).toBe(5);
    expect(buyPack(capped, rejected, noon)).toBe(capped); // 5 coins short
    const all = buyPack(withCoins(capped, 5), rejected, noon);
    expect(coinCount(all)).toBe(0);
    expect(ownedSections(all).flatMap(({ words }) => words)).toHaveLength(25 + 15);
    expect(readSave(toSave(all))).toEqual({ ok: true, game: all });
  }
});

test("the tutorial sells only the mini-packs, and other packs after one is chosen", () => {
  onSale.ids = ["basics", "colors", ...miniPackIds, "animals_1"];
  const won = addMotherlode(home, noon);
  expect(packsInShop(won)).toEqual(["basics", "colors", ...miniPackIds]);
  expect(buyPack(won, packs.animals_1!, noon)).toBe(won);
  const chosen = buyPack(won, packs.daily_1!, noon);
  expect(packsInShop(chosen)).toContain("animals_1");
  expect(buyPack(chosen, packs.animals_1!, noon)).toBe(chosen); // the cap comes first
  const capped = wearLook(chosen, capOn, noon);
  expect(packPrice(packs.animals_1!, capped)).toBe(50);
  expect(buyPack(capped, packs.animals_1!, noon).ownedPacks).toContain("animals_1");
  expect(packsInShop(rich)).toEqual(onSale.ids);
});

test("a mini-pack is 5 coins after the tutorial too, and none is for sale before all are", () => {
  onSale.ids = ["basics", "colors", ...miniPackIds];
  expect(packPrice(packs.daily_1!, rich)).toBe(5);
  onSale.ids = ["basics", "colors"];
  expect(buyPack(rich, packs.daily_1!, noon)).toBe(rich);
  expect(packsInShop({ ...rich, ownedPacks: [...freePacks, "colors_2"] })).toEqual(onSale.ids);
});

test("prices follow the iOS tiers", () => {
  expect([goldSparkles.price, fullPackPrice(oz), fullPackPrice(greetings)]).toEqual([30, 150, 50]);
});

test("a look is bought all or nothing, and only once", () => {
  const both = toggled(capOn, goldSparkles);
  const short = withCoins({ ...fresh, tutorial: null }, 34);
  expect(wearLook(short, both, noon)).toBe(short);

  const bought = wearLook(rich, both, noon);
  expect(coinCount(bought)).toBe(465);
  const bare = wearLook(bought, {}, noon);
  expect(bare.creature.look).toEqual({});
  expect(coinCount(wearLook(bare, both, noon))).toBe(465);
});

test("a friend costs 200, arrives well fed, and dresses for itself", () => {
  const game = adoptOli(wearLook(rich, capOn, noon));
  expect(coinCount(game)).toBe(295);
  expect(game.creature.species).toBe("hyrax");
  expect(game.ownedPacks).toEqual(freePacks);
  expect(adoptOli(game)).toBe(game);

  const withOli = switchCreature(game, "octopus", noon);
  expect(withOli.creature).toMatchObject({ satiation: 100, look: {} });
  const both = wearLook(withOli, capOn, noon); // the cap is shared
  expect(coinCount(both)).toBe(295);
  expect(switchCreature(both, "hyrax", noon).creature.look).toEqual(capOn);
});

test("a creature that hasn't been adopted can't come out", () => {
  expect(switchCreature(fresh, "octopus", noon)).toBe(fresh);
});

test("after the tutorial, a new pack starts straight away", () => {
  expect(buyPack(rich, oz, noon).packId).toBe("oz");
  const poor = { ...rich, coins: [] };
  expect(buyPack(poor, oz, noon)).toBe(poor);
});

test("each tutorial step is pointed out once", () => {
  const seen = markSeen(fresh, "feed");
  expect(seen.tutorial).toEqual({ seen: ["feed"] });
  expect(markSeen(seen, "feed")).toBe(seen);
});

test("someone who was partway through the ten-word intro can still set out", () => {
  const oldOrder = ["zombie", "to_adore", "piano", "museum", "dragon", "mummy", "to_visit", "to_observe", "theater", "blue"];
  for (let count = 0; count <= oldOrder.length; count++) {
    const progress = { es: Object.fromEntries(oldOrder.slice(0, count).map((id) => [id, state()])) };
    const old = readSave({ app: "glossolalia", version: 10, game: { ...fresh, progress, packId: count > 6 ? "colors" : "basics" } });
    if (!old.ok) throw new Error(old.reason);
    let { game } = old;
    for (let lesson = 0; tutorialStep(game) !== "expedition"; lesson++) {
      expect(lesson, `${count} words met`).toBeLessThan(3);
      if (tutorialStep(game) === "swapPacks") game = switchPack(game, "colors");
      const met = progressOf(game);
      const round = beginRound(game, roundWords(game), noon, seededRandom(1));
      const taught = round.questions.map(({ word }) => [word.id, met[word.id] ?? state()] as const);
      game = { ...game, progress: { es: { ...met, ...Object.fromEntries(taught) } } };
    }
    expect(canSetOut(game), `${count} words met`).toBe(true);
  }
});
