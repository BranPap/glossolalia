import { balance, type CoinEntry } from "./coins";
import {
  capFullPrice,
  friendPrice,
  friendStartingSatiation,
  gCapId,
  itemPrices,
  motherlodeCoins,
  packPrices,
  tutorialPrice,
} from "./constants";
import type { Species } from "./mood";
import { type Game, hasAdopted, type Look } from "./play";
import { canSwitchPacks, isShopLocked } from "./tutorial";
import type { Pack, Rarity } from "./words";

export const slots = ["hat", "aura"] as const;
export type Slot = (typeof slots)[number];

export interface Item {
  id: string;
  slot: Slot;
  price: number;
  /** The price before a sale. */
  fullPrice?: number;
  /** Missing for the G cap, which sits outside the tiers. */
  rarity?: Rarity;
}

// Ids match the iOS app's.
export const gCap: Item = {
  id: gCapId,
  slot: "hat",
  price: tutorialPrice,
  fullPrice: capFullPrice,
};
export const goldSparkles: Item = {
  id: "aura.sparkles",
  slot: "aura",
  price: itemPrices.common,
  rarity: "common",
};
export const items: readonly Item[] = [gCap, goldSparkles];

/** A starter pack is only ever sold in the tutorial; later ones come with their creature. */
export const packPrice = ({ price, rarity, sampler }: Pack): number =>
  sampler ? tutorialPrice : (price ?? packPrices[rarity]);

/** Puts an item on, in place of whatever is in its slot, or takes it off. */
export function toggled(look: Look, { id, slot }: Item): Look {
  const { [slot]: worn, ...others } = look;
  return worn === id ? others : { ...others, [slot]: id };
}

export const wears = (look: Look, { id, slot }: Item) => look[slot] === id;
export const isSameLook = (a: Look, b: Look) => slots.every((slot) => a[slot] === b[slot]);

/** What has to be bought to wear a look. */
export const unownedIn = (look: Look, game: Game): Item[] =>
  items.filter((item) => wears(look, item) && !game.ownedItems.includes(item.id));

export const totalPrice = (basket: readonly Item[]) =>
  basket.reduce((total, { price }) => total + price, 0);

/** While the shop is locked, only the tutorial's two buys are for sale. */
export const isItemLocked = (game: Game, item: Item) => isShopLocked(game) && item !== gCap;
export const isPackLocked = (game: Game, pack: Pack) =>
  isShopLocked(game) && pack.sampler !== game.creature.species;

type Purchase = Pick<CoinEntry, "reason" | "key"> & { price: number };

/** The ledger after paying for everything, or null if the coins fall short. */
function pay(game: Game, purchases: Purchase[], at: number): CoinEntry[] | null {
  const total = purchases.reduce((sum, { price }) => sum + price, 0);
  if (balance(game.coins) < total) return null;
  return [
    ...game.coins,
    ...purchases.map(({ price, reason, key }) => ({ amount: -price, reason, key, date: at })),
  ];
}

// Each of these returns the game unchanged if the purchase isn't allowed.

/** Wears a look, buying whatever in it isn't owned yet: all of it or nothing. */
export function wearLook(game: Game, look: Look, at: number): Game {
  const basket = unownedIn(look, game);
  if (basket.some((item) => isItemLocked(game, item))) return game;
  const coins = pay(
    game,
    basket.map(({ id, price }) => ({ price, reason: "item", key: `buy.item.${id}` })),
    at,
  );
  if (!coins) return game;
  return {
    ...game,
    coins,
    ownedItems: [...game.ownedItems, ...basket.map(({ id }) => id)],
    creature: { ...game.creature, look },
  };
}

/** Buys a pack and starts on it, unless the tutorial still keeps the player in Basics. */
export function buyPack(game: Game, pack: Pack, basics: Pack, at: number): Game {
  if (game.ownedPacks.includes(pack.id) || isPackLocked(game, pack)) return game;
  // The other creature's starter pack comes with the creature.
  if (pack.sampler && !hasAdopted(game, pack.sampler)) return game;
  const coins = pay(
    game,
    [{ price: packPrice(pack), reason: "pack", key: `buy.pack.${pack.id}` }],
    at,
  );
  if (!coins) return game;
  return switchPack({ ...game, coins, ownedPacks: [...game.ownedPacks, pack.id] }, pack.id, basics);
}

/** Starts on another owned pack. The first switch ends the tutorial. */
export function switchPack(game: Game, packId: string, basics: Pack): Game {
  if (packId === game.packId || !game.ownedPacks.includes(packId)) return game;
  return canSwitchPacks(game, basics) ? { ...game, packId, tutorial: null } : game;
}

/** A new friend waits at home, well fed, and brings its starter pack. */
export function adoptFriend(
  game: Game,
  species: Species,
  name: string,
  starterPack: Pack,
  at: number,
): Game {
  if (hasAdopted(game, species) || isShopLocked(game)) return game;
  const coins = pay(
    game,
    [{ price: friendPrice, reason: "friend", key: `buy.friend.${species}` }],
    at,
  );
  if (!coins) return game;
  return {
    ...game,
    coins,
    resting: {
      ...game.resting,
      [species]: { name, look: {}, satiation: friendStartingSatiation },
    },
    ownedPacks: [...game.ownedPacks, starterPack.id],
  };
}

export const addMotherlode = (game: Game, at: number): Game => ({
  ...game,
  coins: [...game.coins, { amount: motherlodeCoins, reason: "motherlode", date: at }],
});
