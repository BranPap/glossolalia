import { useCallback, useEffect, useRef, useState } from "react";
import type { Game } from "../engine/play";
import { readSave, toSave } from "./file";
import { clearStored, loadStored, store } from "./storage";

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

  const change = useCallback((game: Game) => {
    setLoaded((previous) => ({
      status: "ready",
      game,
      isSaving: previous.status !== "ready" || previous.isSaving,
    }));
    store(toSave(game)).then(
      () => {
        channel.current?.postMessage(toSave(game));
        setLoaded((now) => (now.status === "ready" ? { ...now, isSaving: true } : now));
      },
      () => setLoaded((now) => (now.status === "ready" ? { ...now, isSaving: false } : now)),
    );
  }, []);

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
  }, [change]);

  return { loaded, change, startOver };
}
