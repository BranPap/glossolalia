import { expect, test } from "vitest";
import { freePacks } from "../engine/constants";
import { packs, starterPackFor } from "../content";
import { coinCount, type Game, newGame, switchCreature } from "../engine/play";
import {
  addMotherlode,
  adoptFriend,
  buyPack,
  gCap,
  goldSparkles,
  packPrice,
  switchPack,
  toggled,
  wearLook,
} from "../engine/shop";
import { markSeen, tutorialStep } from "../engine/tutorial";
import { basics, noon, state } from "./support";

const starter = packs.starter!;
const oz = packs.oz!;
const hopPack = starterPackFor("hyrax");
const oliPack = starterPackFor("octopus");

const fresh = newGame("hyrax", "Hop", noon);
const withCoins = (game: Game, amount: number): Game => ({
  ...game,
  coins: [...game.coins, { amount, reason: "fill-up", date: noon }],
});
const metBasics = { es: Object.fromEntries(basics.map(({ id }) => [id, state()])) };
const capOn = toggled({}, gCap);
const adoptOli = (game: Game) => adoptFriend(game, "octopus", "Oli", oliPack, noon);
/** Past the tutorial, with 500 coins. */
const rich = addMotherlode({ ...fresh, tutorial: null }, noon);

test("the first fill-up pays for exactly the G cap and the starter pack", () => {
  expect(tutorialStep(fresh, starter)).toBe("feed");
  expect(tutorialStep({ ...fresh, roundsPlayed: 1 }, starter)).toBe("feedMore");

  const paid = withCoins(fresh, 10);
  expect(tutorialStep(paid, starter)).toBe("cap");
  const capped = wearLook(paid, capOn, noon);
  expect(capped.creature.look).toEqual({ hat: "hat.gcap" });
  expect(tutorialStep(capped, starter)).toBe("starterPack");

  const done = buyPack(capped, hopPack, starter, noon);
  expect(coinCount(done)).toBe(0);
  expect(done.packId).toBe("starter"); // Basics comes first
  expect(tutorialStep(done, starter)).toBe("basics");
  expect(switchPack(done, hopPack.id, starter)).toBe(done);

  const met = { ...done, progress: metBasics };
  expect(tutorialStep(met, starter)).toBe("switchPack");
  const switched = switchPack(met, hopPack.id, starter);
  expect(switched).toMatchObject({ packId: "sampler_hyrax", tutorial: null });
  expect(tutorialStep(switched, starter)).toBeNull();
});

test("nothing else is for sale until both tutorial buys are made", () => {
  const game = addMotherlode(fresh, noon);
  expect(wearLook(game, toggled({}, goldSparkles), noon)).toBe(game);
  expect(wearLook(game, toggled(capOn, goldSparkles), noon)).toBe(game);
  expect(buyPack(game, oz, starter, noon)).toBe(game);
  expect(buyPack(game, oliPack, starter, noon)).toBe(game);
  expect(adoptOli(game)).toBe(game);

  const open = buyPack(wearLook(game, capOn, noon), hopPack, starter, noon);
  const withOz = buyPack(open, oz, starter, noon);
  expect(withOz.ownedPacks).toContain("oz");
  expect(withOz.packId).toBe("starter");
  expect(adoptOli(open).ownedPacks).toContain(oliPack.id);
});

test("the starter pack can come before the cap", () => {
  const game = buyPack(withCoins(fresh, 10), hopPack, starter, noon);
  expect(tutorialStep(game, starter)).toBe("cap");
});

test("prices follow the iOS tiers", () => {
  expect([goldSparkles.price, packPrice(oz), packPrice(starter)]).toEqual([30, 150, 0]);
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

test("a friend costs 200, arrives well fed with its pack, and dresses for itself", () => {
  const game = adoptOli(wearLook(rich, capOn, noon));
  expect(coinCount(game)).toBe(295);
  expect(game.creature.species).toBe("hyrax");
  expect(game.ownedPacks).toEqual([...freePacks, oliPack.id]);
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
  expect(buyPack(rich, oz, starter, noon).packId).toBe("oz");
  const poor = { ...rich, coins: [] };
  expect(buyPack(poor, oz, starter, noon)).toBe(poor);
});

test("each tutorial step is pointed out once", () => {
  const seen = markSeen(fresh, "feed");
  expect(seen.tutorial).toEqual({ seen: ["feed"] });
  expect(markSeen(seen, "feed")).toBe(seen);
});
