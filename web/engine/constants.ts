// Every tuning number, copied from Constants.swift. Times are in milliseconds.

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const maxSatiation = 100;
/** Full to empty in 12 hours. */
export const decayPerHour = 100 / 12;
/** Low enough that filling up takes the intro's two rounds. */
export const startingSatiation = 15;
/** How a creature arrives the first time it comes out. */
export const friendStartingSatiation = 100;
export const starvingBelow = 12;
export const hungryBelow = 60;
/** From here up the creature is too full to eat, and rounds are practice. */
export const fullFrom = 90;

export const snack = 10;
export const retrySnack = 5;

export const roundLength = 6;
export const newWordsWhileFewMet = 4;
export const newWordsAfterwards = 3;
export const fewWordsMetLimit = 6;
/** What the intro's first round teaches: the first words of Cognates of Creation. */
export const introCognates: readonly string[] = ["zombie", "mummy", "to_observe", "to_visit", "moon"];
/** What its second round teaches: all of Colors of Creation. */
export const introColours: readonly string[] = ["red", "blue", "green", "white", "black"];
export const introWords: readonly string[] = [...introCognates, ...introColours];
export const optionCount = 4;
/** From this level a word with an emoji can be asked by picture alone. */
export const pictureQuestionsFromLevel = 2;

export const maxLevel = 5;
export const masteredLevel = 4;
/** How long until a word is due again, by the level it has just reached. */
export const levelIntervals = [0, 4 * HOUR, DAY, 3 * DAY, 7 * DAY, 21 * DAY] as const;

export const coinsPerFill = 10;
export const coinsPerMastery = 5;

// Expeditions
export const stopsPerExpedition = 5;
export const stopsPerRegion = 7;
/** How many sentences a player must have learned every word of before expeditions have regions. */
export const sentencesForRegions = 50;
/** What the first region puts in the bag. The second adds twice this, the third three times. */
export const coinsPerRegion = 5;
export const dailyExpeditionCoins = 50;
/** The share of the bag that the statue takes for a clue: anything from `min` to `max`, and at least a coin. */
export const forageCost = { min: 0.1, max: 0.4 };
/** For the whole expedition: only foraging brings one back. */
export const strikesAllowed = 3;

/** The packs everyone has from the start. */
export const freePacks: readonly string[] = ["basics", "colors"];
/** The one the intro has the player switch to for their second round. */
export const coloursPackId = "colors";
/** Everyone picks one of these for their first purchase. The others merge into Rejected Vocab. */
export const miniPackIds: readonly string[] = ["colors_2", "aquatic_1", "daily_1"];
/** The pack made of the mini-packs that a player who chose this one didn't. */
export const rejectedPackId = (chosen: string) => `rejected_${chosen}`;
/**
 * The packs in the shop, in order. For the alpha, The Wizard of Oz, Greetings and the creatures'
 * starter packs are left out, and so are Terran Creatures 1 (animals_1) and Instruments of Chaos 1 (instruments_1) until
 * they have sentences; players who already have them keep them. The mini-packs are sold all together or not at all.
 * The tutorial has the player buy a first pack, if there's one here that isn't free.
 */
export const shopPackIds: readonly string[] = ["basics", "colors", ...miniPackIds];

// Shop prices, in coins
export const gCapId = "hat.gcap";
/** The G cap, the first pack and any mini-pack. The intro's coins pay for the cap and one pack. */
export const tutorialPrice = 5;
/** Shown crossed out on the G cap: the tutorial has it on sale. */
export const capFullPrice = 10;
export const friendPrice = 200;
export const itemPrices = { common: 30, rare: 60, legendary: 90 } as const;
export const rejectedPackPrice = 10;
export const packPrices = { common: 50, rare: 100, legendary: 150 } as const;
/** The dev tools' gift. */
export const motherlodeCoins = 500;

export const nameMaxLength = 20;

export const captionInterval = 20 * MINUTE;

// Feel
export const eatingDuration = 1000;
export const autoAdvanceDelay = 1100;
export const snackFlightDuration = 650;
/** To the bush and back with whatever was picked. */
export const pluckDuration = 1400;
/** Once it's back, a moment before the player finds out what it is. */
export const pluckSuspense = 300;
