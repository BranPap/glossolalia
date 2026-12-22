import type { SaveFile } from "./file";

// One IndexedDB record holds the whole save.
const databaseName = "glossolalia";
const storeName = "saves";
const key = "current";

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

export const store = (save: SaveFile): Promise<unknown> =>
  run("readwrite", (objects) => objects.put(save, key));

export const clearStored = (): Promise<unknown> => run("readwrite", (objects) => objects.delete(key));
