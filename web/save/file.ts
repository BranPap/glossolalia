import { packs } from "../content";
import type { CoinEntry } from "../engine/coins";
import { freePacks, maxLevel, maxSatiation } from "../engine/constants";
import type { History } from "../engine/history";
import { type Species, sleepWindows } from "../engine/mood";
import type { Game, Look, Resting } from "../engine/play";
import { type Pronouns, pronounSets } from "../engine/pronouns";
import type { WordState } from "../engine/repetition";
import { items, type Slot, slots } from "../engine/shop";
import { tutorialSteps } from "../engine/tutorial";
import { type HistoryFile, readHistory } from "./history";

/** Raise this when the shape of `Game` changes, and upgrade older saves in `readSave`. */
export const saveVersion = 11;

export interface SaveFile {
  app: "glossolalia";
  version: number;
  game: Game;
  /** Only in copies made since the game started keeping one. In the browser it's stored apart. */
  history?: HistoryFile;
}

export type ReadResult =
  | { ok: true; game: Game }
  | { ok: false; reason: "damaged" | "newer" };

export const toSave = (game: Game): SaveFile => ({ app: "glossolalia", version: saveVersion, game });

/** Checks a save from storage or from a file, which anyone could have edited. */
export function readSave(value: unknown): ReadResult {
  if (!isRecord(value) || value.app !== "glossolalia" || !isCount(value.version)) {
    return { ok: false, reason: "damaged" };
  }
  if (value.version > saveVersion) return { ok: false, reason: "newer" };
  const game = upgrade(value.game, value.version);
  return isGame(game) ? { ok: true, game } : { ok: false, reason: "damaged" };
}

function upgrade(game: unknown, version: number): unknown {
  if (!isRecord(game)) return game;
  let upgraded = game;
  // Version 1 had only Hop.
  if (version < 2) upgraded = { ...upgraded, resting: {} };
  if (version < 3) upgraded = addShop(upgraded);
  if (version < 5) upgraded = addBasics(upgraded);
  if (version < 6) upgraded = addPronouns(upgraded);
  // Before version 7, words couldn't be turned off.
  if (version < 7) upgraded = { ...upgraded, wordsOff: {} };
  // Before version 8, nothing explained expeditions, so everyone gets the guide once.
  if (version < 8) upgraded = { ...upgraded, sawExpeditionGuide: false };
  if (version < 9) upgraded = addColours(upgraded);
  // Before version 10, the sentences couldn't be scried.
  if (version < 10) upgraded = { ...upgraded, sawScryWarning: false };
  if (version < 11) upgraded = restartIntro(keepColours(upgraded));
  return upgraded;
}

/**
 * Before version 5, Basics was the greetings, which these players keep, and version 4 had
 * today's Basics as five packs named world_. They have seen the shop, so they skip the intro.
 */
function addBasics(game: Fields): Fields {
  const { ownedPacks, packId } = game;
  if (!Array.isArray(ownedPacks)) return game;
  const isWorldPack = (id: unknown) => isText(id) && id.startsWith("world_");
  return {
    ...game,
    ownedPacks: [...freePacks, ...ownedPacks.filter((id) => !isWorldPack(id))],
    packId: isWorldPack(packId) ? "basics" : packId,
    tutorial: null,
  };
}

/** Before version 9 the colours were in Basics, so everyone who has it gets their pack too. */
function addColours(game: Fields): Fields {
  const { ownedPacks } = game;
  if (!Array.isArray(ownedPacks)) return game;
  return { ...game, ownedPacks: [...freePacks, ...ownedPacks.filter((id) => !freePacks.includes(id))] };
}

/**
 * Before version 11, grey and yellow were in Colors of Creation. They're in Colors of Creation 2 now,
 * so players who learned either, or are past the tutorial, get that too.
 */
function keepColours(game: Fields): Fields {
  const { ownedPacks, progress, tutorial } = game;
  if (!Array.isArray(ownedPacks) || ownedPacks.includes("colors_2")) return game;
  const words = isRecord(progress) && isRecord(progress.es) ? progress.es : {};
  if (tutorial !== null && !("gray" in words) && !("yellow" in words)) return game;
  return { ...game, ownedPacks: [...ownedPacks, "colors_2"] };
}

/** Version 11's intro starts with other words. Whoever is still in it goes back to the first pack for any they lack. */
function restartIntro(game: Fields): Fields {
  const { tutorial, coins } = game;
  const hasWon = Array.isArray(coins) && coins.some((entry) => isRecord(entry) && entry.reason === "expedition");
  return tutorial === null || hasWon ? game : { ...game, packId: "basics" };
}

/**
 * Version 2 had no shop. Its players keep the creatures they have had out, with
 * their starter packs, and skip the tutorial.
 */
function addShop(game: Fields): Fields {
  const { creature, resting } = game;
  if (!isRecord(creature) || !isRecord(resting)) return game;
  const dressed = Object.entries(resting).map(([id, value]) => [
    id,
    isRecord(value) ? { ...value, look: {} } : value,
  ]);
  const adopted = [creature.species, ...Object.keys(resting)];
  const starterPacks = Object.values(packs).filter(
    ({ sampler }) => sampler && adopted.includes(sampler),
  );
  return {
    ...game,
    creature: { ...creature, look: {} },
    resting: Object.fromEntries(dressed),
    ownedPacks: ["starter", ...starterPacks.map(({ id }) => id)],
    ownedItems: [],
    tutorial: null,
  };
}

/** Before version 6 the game's text called every creature "they". */
function addPronouns(game: Fields): Fields {
  const { creature, resting } = game;
  if (!isRecord(creature) || !isRecord(resting)) return game;
  const called = (value: unknown) => (isRecord(value) ? { ...value, pronouns: "they" } : value);
  return {
    ...game,
    creature: called(creature),
    resting: Object.fromEntries(Object.entries(resting).map(([id, value]) => [id, called(value)])),
  };
}

export type ReadCopyResult =
  | { ok: true; game: Game; history: History }
  | Extract<ReadResult, { ok: false }>;

/** Reads a copy the player saved, with its learning history if it has one. */
export function readSaveText(text: string): ReadCopyResult {
  try {
    const value = JSON.parse(text);
    const save = readSave(value);
    if (!save.ok) return save;
    const history =
      value.history === undefined ? { answers: [], sentences: [] } : readHistory(value.history);
    return history ? { ...save, history } : { ok: false, reason: "damaged" };
  } catch {
    return { ok: false, reason: "damaged" };
  }
}

type Fields = Record<string, unknown>;

const isRecord = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => Number.isFinite(value);
const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 0;
/** A time JavaScript can show as a date. */
const isTime = (value: unknown): value is number =>
  isNumber(value) && Math.abs(value) <= 8.64e15;

const isSatiation = (value: unknown): value is number =>
  isNumber(value) && value >= 0 && value <= maxSatiation;
const isSpecies = (value: unknown): value is Species =>
  isText(value) && Object.hasOwn(sleepWindows, value);

const isPronouns = (value: unknown): value is Pronouns =>
  pronounSets.includes(value as Pronouns);

const isListOf = (value: unknown, known: readonly string[]): value is string[] =>
  Array.isArray(value) && value.every((id) => known.includes(id));

/** Every slot is empty, or holds an owned item that belongs in it. */
const isLook = (value: unknown, owned: readonly string[]): value is Look =>
  isRecord(value) &&
  Object.entries(value).every(
    ([slot, id]) =>
      slots.includes(slot as Slot) &&
      items.some((item) => item.id === id && item.slot === slot && owned.includes(item.id)),
  );

const isResting = (value: unknown, ownedItems: readonly string[]): value is Resting =>
  isRecord(value) &&
  isText(value.name) &&
  isPronouns(value.pronouns) &&
  isLook(value.look, ownedItems) &&
  isSatiation(value.satiation);

function isWordState(value: unknown): value is WordState {
  return (
    isRecord(value) &&
    isCount(value.level) &&
    value.level <= maxLevel &&
    isTime(value.due) &&
    isCount(value.rightCount) &&
    isCount(value.wrongCount) &&
    isTime(value.lastSeen)
  );
}

function isCoinEntry(value: unknown): value is CoinEntry {
  return (
    isRecord(value) &&
    Number.isSafeInteger(value.amount) &&
    isText(value.reason) &&
    (value.key === undefined || isText(value.key)) &&
    isTime(value.date)
  );
}

function isGame(value: unknown): value is Game {
  if (!isRecord(value)) return false;
  const { creature, resting, ownedPacks, ownedItems, tutorial, progress, wordsOff, coins, streak } =
    value;
  return (
    isListOf(ownedPacks, Object.keys(packs)) &&
    isListOf(ownedItems, items.map(({ id }) => id)) &&
    isRecord(creature) &&
    isSpecies(creature.species) &&
    isText(creature.name) &&
    isPronouns(creature.pronouns) &&
    isLook(creature.look, ownedItems) &&
    isSatiation(creature.satiation) &&
    isTime(creature.fedAt) &&
    isRecord(resting) &&
    !Object.hasOwn(resting, creature.species) &&
    Object.entries(resting).every(([id, value]) => isSpecies(id) && isResting(value, ownedItems)) &&
    value.language === "es" &&
    isText(value.packId) &&
    ownedPacks.includes(value.packId) &&
    (tutorial === null || (isRecord(tutorial) && isListOf(tutorial.seen, tutorialSteps))) &&
    isRecord(progress) &&
    Object.values(progress).every(
      (words) => isRecord(words) && Object.values(words).every(isWordState),
    ) &&
    isRecord(wordsOff) &&
    Object.values(wordsOff).every((ids) => Array.isArray(ids) && ids.every(isText)) &&
    Array.isArray(coins) &&
    coins.every(isCoinEntry) &&
    isRecord(streak) &&
    isCount(streak.days) &&
    isText(streak.lastDay) &&
    isCount(value.snacksEaten) &&
    isCount(value.roundsPlayed) &&
    isTime(value.startedAt) &&
    typeof value.sawExpeditionGuide === "boolean" &&
    typeof value.sawScryWarning === "boolean" &&
    typeof value.sounds === "boolean"
  );
}
