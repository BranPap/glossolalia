import type { AnswerRecord, History, HistoryEntry, SentenceRecord } from "../engine/history";
import type { SaveFile } from "./file";

// One IndexedDB record holds the whole game. The learning history grows for years, so each
// answer is a record of its own beside it, and adding one doesn't rewrite the rest. They share
// a store so that a game and its history are always saved together, and because adding a second
// store would keep the game from opening while an older version is open in another tab.
const databaseName = "glossolalia";
const storeName = "saves";
const key = "current";
const answerKey = ({ time }: AnswerRecord) => ["answer", time];
const sentenceKey = ({ id }: SentenceRecord) => ["sentence", id];
/** Every key that starts with this name: a list sorts after any time or text. */
const keysOf = (name: "answer" | "sentence") => IDBKeyRange.bound([name], [name, []]);

let database: Promise<IDBDatabase> | undefined;

function openDatabase(): Promise<IDBDatabase> {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => {
      // The browser can close it, for example after a long time in the background.
      request.result.onclose = () => (database = undefined);
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  }).catch((error: unknown) => {
    database = undefined;
    throw error;
  });
  return database;
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const transaction = (await openDatabase()).transaction(storeName, mode);
  const request = action(transaction.objectStore(storeName));
  // Without this, the browser waits for the page before it commits, and closing
  // or reloading the page in that moment would lose the change.
  transaction.commit();
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

/** The stored save, unchecked, or undefined if there is none. */
export const loadStored = (): Promise<unknown> => run("readonly", (store) => store.get(key));

/** Saves the game and, if this change was an answer, adds it to the history. */
export const store = (save: SaveFile, entry?: HistoryEntry): Promise<unknown> =>
  run("readwrite", (objects) => {
    if (entry) addTo(objects, [entry.answer], entry.sentence ? [entry.sentence] : []);
    return objects.put(save, key);
  });

/** Saves a loaded copy, and adds its history to the one here or replaces it. */
export const storeCopy = (
  save: SaveFile,
  { answers, sentences }: History,
  keepsHistory: boolean,
): Promise<unknown> =>
  run("readwrite", (objects) => {
    if (!keepsHistory) objects.clear();
    addTo(objects, answers, sentences);
    return objects.put(save, key);
  });

/** Adding something that's already there changes nothing. */
function addTo(
  objects: IDBObjectStore,
  answers: readonly AnswerRecord[],
  sentences: readonly SentenceRecord[],
) {
  for (const answer of answers) objects.put(answer, answerKey(answer));
  for (const sentence of sentences) objects.put(sentence, sentenceKey(sentence));
}

/** The whole learning history, oldest answer first. */
export async function loadHistory(): Promise<History> {
  const [answers, sentences] = await Promise.all([
    run<AnswerRecord[]>("readonly", (objects) => objects.getAll(keysOf("answer"))),
    run<SentenceRecord[]>("readonly", (objects) => objects.getAll(keysOf("sentence"))),
  ]);
  return { answers, sentences };
}

/** Deletes the game and its history. */
export const clearStored = (): Promise<unknown> => run("readwrite", (objects) => objects.clear());
