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
import { type Game, hasAdopted, isFirstLesson, isIntro, type Look } from "./play";
import type { Pronouns } from "./pronouns";
import { endIfNoPacks, isShopLocked, newestPack } from "./tutorial";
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

export const fullPackPrice = ({ price, rarity }: Pack): number => price ?? packPrices[rarity];

/** The tutorial has the first pack on sale, whichever the player picks. */
export const packPrice = (pack: Pack, game: Game): number =>
  game.tutorial && !newestPack(game) ? tutorialPrice : fullPackPrice(pack);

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

/** Nothing is for sale in the intro, then only the tutorial's buys until they are made. */
export const isItemLocked = (game: Game, item: Item) => isIntro(game) || (isShopLocked(game) && item !== gCap);
export const isPackLocked = (game: Game) =>
  isIntro(game) || (isShopLocked(game) && newestPack(game) !== undefined);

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
  return endIfNoPacks({
    ...game,
    coins,
    ownedItems: [...game.ownedItems, ...basket.map(({ id }) => id)],
    creature: { ...game.creature, look },
  });
}

/** Buys a pack and starts on it. In the tutorial the player stays on the pack they have until they switch. */
export function buyPack(game: Game, pack: Pack, at: number): Game {
  if (game.ownedPacks.includes(pack.id) || isPackLocked(game)) return game;
  const coins = pay(
    game,
    [{ price: packPrice(pack, game), reason: "pack", key: `buy.pack.${pack.id}` }],
    at,
  );
  if (!coins) return game;
  const bought = { ...game, coins, ownedPacks: [...game.ownedPacks, pack.id] };
  return game.tutorial ? bought : switchPack(bought, pack.id);
}

/** Starts on another owned pack, once the first lesson is over. */
export const switchPack = (game: Game, packId: string): Game =>
  game.ownedPacks.includes(packId) && !isFirstLesson(game) ? { ...game, packId } : game;

/** A new friend waits at home, well fed. */
export function adoptFriend(
  game: Game,
  species: Species,
  name: string,
  pronouns: Pronouns,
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
      [species]: { name, pronouns, look: {}, satiation: friendStartingSatiation },
    },
  };
}

export const addMotherlode = (game: Game, at: number): Game => ({
  ...game,
  coins: [...game.coins, { amount: motherlodeCoins, reason: "motherlode", date: at }],
});
