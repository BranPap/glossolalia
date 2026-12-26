import { balance, type CoinEntry } from "./coins";
import {
  capFullPrice,
  freePacks,
  friendPrice,
  friendStartingSatiation,
  gCapId,
  itemPrices,
  miniPackIds,
  motherlodeCoins,
  packPrices,
  rejectedPackId,
  shopPackIds,
  tutorialPrice,
} from "./constants";
import type { Species } from "./mood";
import { type Game, hasAdopted, isIntro, type Look } from "./play";
import type { Pronouns } from "./pronouns";
import { arePacksLocked, isShopLocked, needsFirstPack, newestPack } from "./tutorial";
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

/** The first pack is on sale, whichever the player picks: in the tutorial, or later for a mini-pack. */
export const packPrice = (pack: Pack, game: Game): number =>
  (game.tutorial && !newestPack(game)) || miniPackIds.includes(pack.id) ? tutorialPrice : fullPackPrice(pack);

/** The mini-pack this player chose. */
export const chosenMiniPack = (game: Game) => miniPackIds.find((id) => game.ownedPacks.includes(id));

/**
 * What the shop has for this player, in order. Once they have a mini-pack, the others are gone and
 * the pack they merged into is there. It follows from `ownedPacks`, so nothing else is saved.
 * While the tutorial has them choose a mini-pack, no other pack is there to buy instead.
 */
export function packsInShop(game: Game): string[] {
  if (needsFirstPack(game) && miniPackIds.some((id) => shopPackIds.includes(id))) {
    return shopPackIds.filter((id) => freePacks.includes(id) || miniPackIds.includes(id));
  }
  const chosen = chosenMiniPack(game);
  if (!chosen || !shopPackIds.includes(chosen)) return [...shopPackIds];
  const kept = shopPackIds.filter((id) => id === chosen || !miniPackIds.includes(id));
  return [...kept, rejectedPackId(chosen)];
}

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
export const isItemLocked = (game: Game, item: Item) => 
  isIntro(game) || (isShopLocked(game) && (item !== gCap || needsFirstPack(game)));
export const isPackLocked = (game: Game) =>
  isIntro(game) || (isShopLocked(game) && !needsFirstPack(game));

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

/** Buys a pack and starts on it. In the tutorial the player stays on the pack they have until they switch. */
export function buyPack(game: Game, pack: Pack, at: number): Game {
  if (game.ownedPacks.includes(pack.id) || isPackLocked(game)) return game;
  if (!packsInShop(game).includes(pack.id)) return game;
  const coins = pay(
    game,
    [{ price: packPrice(pack, game), reason: "pack", key: `buy.pack.${pack.id}` }],
    at,
  );
  if (!coins) return game;
  const bought = { ...game, coins, ownedPacks: [...game.ownedPacks, pack.id] };
  return game.tutorial ? bought : switchPack(bought, pack.id);
}

/** Starts on another owned pack, unless the tutorial has them locked. */
export const switchPack = (game: Game, packId: string): Game =>
  game.ownedPacks.includes(packId) && !arePacksLocked(game) ? { ...game, packId } : game;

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
