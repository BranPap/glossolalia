import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { creatures, fill, ui } from "../content";
import { coinCount, type Game, newGame, progressOf } from "../engine/play";
import { downloadSave } from "../save/download";
import { readSaveText, toSave } from "../save/file";
import { playChime } from "../sound/chimes";
import "./Settings.css";

interface SettingsProps {
  game: Game;
  onChange: (game: Game) => void;
  onClose: () => void;
}

export function Settings({ game, onChange, onClose }: SettingsProps) {
  const text = ui.settings;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="settings" aria-labelledby="settings-title" onClose={onClose}>
      <header>
        <h1 id="settings-title">{text.title}</h1>
        <button className="done" onClick={() => dialog.current?.close()}>
          {text.done}
        </button>
      </header>

      <section>
        <h2>{text.sounds}</h2>
        <label className="card">
          {text.chimes}
          <input
            type="checkbox"
            checked={game.sounds}
            onChange={({ target }) => {
              onChange({ ...game, sounds: target.checked });
              if (target.checked) playChime("right");
            }}
          />
        </label>
      </section>

      <SavedProgress game={game} onChange={onChange} />
      <StartOver game={game} onChange={onChange} onReset={() => dialog.current?.close()} />

      <a href={`${import.meta.env.BASE_URL}credits.html`}>{ui.placeholder.credits}</a>
    </dialog>
  );
}

type Loading =
  | { step: "confirm"; game: Game }
  | { step: "loaded" }
  | { step: "failed"; reason: "damaged" | "newer" };

function SavedProgress({ game, onChange }: Pick<SettingsProps, "game" | "onChange">) {
  const text = ui.placeholder;
  const picker = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState<Loading | null>(null);

  async function readFile({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0];
    if (!file) return;
    const result = readSaveText(await file.text());
    target.value = ""; // so that picking the same file again still counts as a change
    setLoading(
      result.ok
        ? { step: "confirm", game: result.game }
        : { step: "failed", reason: result.reason },
    );
  }

  return (
    <section>
      <h2>{text.saveTitle}</h2>
      <div className="card">
        <p>{fill(text.saveExplained, { name: game.creature.name })}</p>
        <div className="buttons">
          <button className="quiet-button" onClick={() => downloadSave(toSave(game))}>
            {text.saveCopy}
          </button>
          <button className="quiet-button" onClick={() => picker.current?.click()}>
            {text.loadCopy}
          </button>
          <input
            ref={picker}
            type="file"
            accept=".json,application/json"
            aria-label={text.loadCopy}
            hidden
            onChange={readFile}
          />
        </div>
        <div role="status">
          {loading?.step === "confirm" && (
            <p>
              {fill(text.loadConfirm, {
                met: Object.keys(progressOf(loading.game)).length,
                coins: coinCount(loading.game),
              })}
            </p>
          )}
          {loading?.step === "loaded" && <p>{text.loaded}</p>}
          {loading?.step === "failed" && (
            <p>{loading.reason === "newer" ? text.newerFile : text.badFile}</p>
          )}
        </div>
        {loading?.step === "confirm" && (
          <div className="buttons">
            <button
              className="gold-button"
              onClick={() => {
                onChange(loading.game);
                setLoading({ step: "loaded" });
              }}
            >
              {text.loadIt}
            </button>
            <button className="quiet-button" onClick={() => setLoading(null)}>
              {ui.settings.cancel}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function StartOver({
  game,
  onChange,
  onReset,
}: Pick<SettingsProps, "game" | "onChange"> & { onReset: () => void }) {
  const text = ui.settings;
  const [isConfirming, setIsConfirming] = useState(false);
  const { name, species } = game.creature;
  return (
    <section>
      <h2>{text.startOver}</h2>
      <div className="card">
        <p>{fill(ui.placeholder.resetExplained, { name })}</p>
        {isConfirming ? (
          <>
            <p role="alert">
              <b>{text.areYouSure}</b>
            </p>
            <div className="buttons">
              <button
                className="quiet-button danger"
                onClick={() => {
                  onChange(newGame(creatures[species].defaultName, Date.now(), game.sounds));
                  onReset();
                }}
              >
                {text.deleteEverything}
              </button>
              <button className="quiet-button" onClick={() => setIsConfirming(false)}>
                {text.cancel}
              </button>
            </div>
          </>
        ) : (
          <button className="quiet-button danger" onClick={() => setIsConfirming(true)}>
            {text.resetAll}
          </button>
        )}
      </div>
    </section>
  );
}
