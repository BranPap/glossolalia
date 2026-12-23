import { beforeEach, expect, test, vi } from "vitest";
import { freePacks } from "../engine/constants";
import { packs } from "../content";
import { payForExpedition } from "../engine/expedition";
import { coinCount, type Game, newGame, switchCreature } from "../engine/play";
import {
  addMotherlode,
  adoptFriend,
  buyPack,
  fullPackPrice,
  gCap,
  goldSparkles,
  packPrice,
  switchPack,
  toggled,
  wearLook,
} from "../engine/shop";
import { markSeen, tutorialStep } from "../engine/tutorial";
import { basics, noon, state } from "./support";

/** What the shop sells, so these tests don't change with the alpha's packs. */
const onSale = vi.hoisted(() => ({ ids: [] as string[] }));
vi.mock("../engine/constants", async (original) => ({
  ...(await original<typeof import("../engine/constants")>()),
  get shopPackIds() {
    return onSale.ids;
  },
}));
beforeEach(() => {
  onSale.ids = ["basics", "oz", "starter"];
});

const greetings = packs.starter!;
const oz = packs.oz!;

const fresh = newGame("hyrax", "Hop", noon);
const withCoins = (game: Game, amount: number): Game => ({
  ...game,
  coins: [...game.coins, { amount, reason: "fill-up", date: noon }],
});
const met = (count: number) => ({
  es: Object.fromEntries(basics.slice(0, count).map(({ id }) => [id, state()])),
});
/** Knows ten words and has won the first expedition, but earned nothing else. */
const home = payForExpedition({ ...fresh, progress: met(10) }, noon);
const capOn = toggled({}, gCap);
const adoptOli = (game: Game) => adoptFriend(game, "octopus", "Oli", "she", noon);
/** Past the tutorial, with 500 coins. */
const rich = addMotherlode({ ...fresh, tutorial: null }, noon);

test("ten words open the first expedition, and winning it opens the shop", () => {
  expect(tutorialStep(fresh)).toBe("feed");
  expect(tutorialStep({ ...fresh, roundsPlayed: 2, progress: met(9) })).toBe("feedMore");
  const ready = { ...withCoins(fresh, 10), progress: met(10) };
  expect(tutorialStep(ready)).toBe("expedition");
  expect(wearLook(ready, capOn, noon)).toBe(ready);
  expect(buyPack(ready, oz, noon)).toBe(ready);
  expect(adoptOli(ready)).toBe(ready);

  const won = payForExpedition(ready, noon);
  expect(tutorialStep(won)).toBe("cap");
  const capped = wearLook(won, capOn, noon);
  expect(capped.creature.look).toEqual({ hat: "hat.gcap" });
  expect(tutorialStep(capped)).toBe("starterPack");

  const done = buyPack(capped, oz, noon);
  expect(coinCount(done)).toBe(5);
  expect(done.packId).toBe("basics"); // the player switches when they like
  expect(tutorialStep(done)).toBe("switchPack");
  expect(switchPack(done, "oz").packId).toBe("oz");
  expect(markSeen(done, "switchPack").tutorial).toBeNull();
});

test("a player who never filled Hop up can afford the cap, then feeds for the pack", () => {
  expect(tutorialStep(home)).toBe("cap");
  expect(tutorialStep(wearLook(home, capOn, noon))).toBe("coins");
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

test("with no pack to sell, the tutorial ends with the cap and the shop opens", () => {
  onSale.ids = ["basics"];
  expect(tutorialStep(home)).toBe("cap");
  expect(adoptOli(addMotherlode(home, noon)).resting.octopus).toBeUndefined();
  const capped = wearLook(addMotherlode(home, noon), capOn, noon);
  expect(capped.tutorial).toBeNull();
  expect(adoptOli(capped).resting.octopus).toBeDefined();
});

test("a player who had the cap before the packs went isn't stuck", () => {
  const capped = wearLook(home, capOn, noon);
  expect(tutorialStep(capped)).toBe("coins");
  onSale.ids = ["basics"];
  expect(tutorialStep(capped)).toBeNull();
});

test("the tutorial's first pack costs 5, whichever it is, and the next its full price", () => {
  expect([packPrice(oz, home), packPrice(greetings, home)]).toEqual([5, 5]);
  expect(packPrice(greetings, buyPack(home, oz, noon))).toBe(50);
  expect(packPrice(oz, rich)).toBe(150);
});

test("the first pack can come before the cap", () => {
  const game = buyPack(home, oz, noon);
  expect(game.ownedPacks).toContain("oz");
  expect(tutorialStep(withCoins(game, 5))).toBe("cap");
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
