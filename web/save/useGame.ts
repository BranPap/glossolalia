import { useCallback, useEffect, useRef, useState } from "react";
import { creatures } from "../content";
import { type Game, newGame } from "../engine/play";
import { readSave, toSave } from "./file";
import { loadStored, store } from "./storage";

export type Loaded =
  | { status: "loading" }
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

  useEffect(() => {
    let isCurrent = true;
    const startNew = () => change(newGame(creatures.hyrax.defaultName, Date.now()));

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
      const save = readSave(data);
      if (save.ok) setLoaded({ status: "ready", game: save.game, isSaving: true });
    };
    return () => {
      isCurrent = false;
      channel.current?.close();
    };
  }, [change]);

  return { loaded, change };
}
