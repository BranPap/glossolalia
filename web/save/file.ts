import type { CoinEntry } from "../engine/coins";
import { maxLevel, maxSatiation } from "../engine/constants";
import { type Species, sleepWindows } from "../engine/mood";
import type { Game, Resting } from "../engine/play";
import type { WordState } from "../engine/repetition";

/** Raise this when the shape of `Game` changes, and upgrade older saves in `readSave`. */
export const saveVersion = 2;

export interface SaveFile {
  app: "glossolalia";
  version: number;
  game: Game;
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
  // Version 1 had only Hop.
  return version < 2 ? { ...game, resting: {} } : game;
}

export function readSaveText(text: string): ReadResult {
  try {
    return readSave(JSON.parse(text));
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

const isResting = (value: unknown): value is Resting =>
  isRecord(value) && isText(value.name) && isSatiation(value.satiation);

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
  const { creature, resting, progress, coins, streak } = value;
  return (
    isRecord(creature) &&
    isSpecies(creature.species) &&
    isText(creature.name) &&
    isSatiation(creature.satiation) &&
    isTime(creature.fedAt) &&
    isRecord(resting) &&
    !Object.hasOwn(resting, creature.species) &&
    Object.entries(resting).every(([id, value]) => isSpecies(id) && isResting(value)) &&
    value.language === "es" &&
    value.packId === "starter" &&
    isRecord(progress) &&
    Object.values(progress).every(
      (words) => isRecord(words) && Object.values(words).every(isWordState),
    ) &&
    Array.isArray(coins) &&
    coins.every(isCoinEntry) &&
    isRecord(streak) &&
    isCount(streak.days) &&
    isText(streak.lastDay) &&
    isCount(value.snacksEaten) &&
    isCount(value.roundsPlayed) &&
    isTime(value.startedAt) &&
    typeof value.sounds === "boolean"
  );
}
