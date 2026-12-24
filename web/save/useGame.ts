import { useCallback, useEffect, useRef, useState } from "react";
import type { History, HistoryEntry } from "../engine/history";
import type { Game } from "../engine/play";
import { readSave, toSave } from "./file";
import { clearStored, loadStored, store, storeCopy } from "./storage";

export type Loaded =
  | { status: "loading" }
  /** No game yet: the welcome screen starts one. */
  | { status: "new" }
  | { status: "ready"; game: Game; isSaving: boolean }
  /** There is a save, but it can't be used. It is left alone until the player decides. */
  | { status: "unreadable"; raw: unknown };

/** Loads the game, saves every change, and keeps other open tabs up to date. */
export function useGame() {
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });
  const channel = useRef<BroadcastChannel | null>(null);

  /** Shows a game while `stored` saves it. */
  const show = useCallback((game: Game, stored: Promise<unknown>) => {
    setLoaded((previous) => ({
      status: "ready",
      game,
      isSaving: previous.status !== "ready" || previous.isSaving,
    }));
    stored.then(
      () => {
        channel.current?.postMessage(toSave(game));
        setLoaded((now) => (now.status === "ready" ? { ...now, isSaving: true } : now));
      },
      () => setLoaded((now) => (now.status === "ready" ? { ...now, isSaving: false } : now)),
    );
  }, []);

  /** `entry` is what to add to the learning history when the change is an answer. */
  const change = useCallback(
    (game: Game, entry?: HistoryEntry) => show(game, store(toSave(game), entry)),
    [show],
  );

  /**
   * Replaces the game with a copy. If it's a copy of this same game, both histories are kept:
   * answers given since the copy was made, or on another device, still happened.
   */
  const loadCopy = useCallback(
    (copy: Game, history: History, current: Game) =>
      show(copy, storeCopy(toSave(copy), history, copy.startedAt === current.startedAt)),
    [show],
  );

  /** Deletes the game, which leads back to the welcome screen. */
  const startOver = useCallback(() => {
    setLoaded({ status: "new" });
    clearStored().then(
      () => channel.current?.postMessage(null),
      () => {}, // nothing can be stored here, so there is nothing to delete
    );
  }, []);

  useEffect(() => {
    let isCurrent = true;
    const startNew = () => setLoaded({ status: "new" });

    loadStored().then(
      (raw) => {
        if (!isCurrent) return;
        if (raw === undefined) return startNew();
        const save = readSave(raw);
        setLoaded(
          save.ok
            ? { status: "ready", game: save.game, isSaving: true }
            : { status: "unreadable", raw },
        );
      },
      // Storage is blocked: play anyway, and say that nothing is kept.
      () => isCurrent && startNew(),
    );

    channel.current = new BroadcastChannel("glossolalia");
    channel.current.onmessage = ({ data }) => {
      if (data === null) return startNew();
      const save = readSave(data);
      if (save.ok) setLoaded({ status: "ready", game: save.game, isSaving: true });
    };
    return () => {
      isCurrent = false;
      channel.current?.close();
    };
  }, []);

  return { loaded, change, loadCopy, startOver };
}
