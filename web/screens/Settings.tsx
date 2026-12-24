import { type ChangeEvent, useRef, useState } from "react";
import { fill, fillFor, speciesIds, ui } from "../content";
import { motherlodeCoins } from "../engine/constants";
import type { History } from "../engine/history";
import { coinCount, type Game, progressOf, setPronouns } from "../engine/play";
import { addMotherlode } from "../engine/shop";
import { downloadSave } from "../save/download";
import { readSaveText, toSave } from "../save/file";
import { playChime } from "../sound/chimes";
import { About } from "./About";
import { CoinBadge, PronounPicker, Sheet } from "./parts";
import "./Settings.css";

const donateUrl = "https://ko-fi.com/drbran";
const websiteUrl = "https://branpap.com";

export interface SettingsProps {
  game: Game;
  onChange: (game: Game) => void;
  onLoadCopy: (copy: Game, history: History) => void;
  onStartOver: () => void;
  onClose: () => void;
}

export function Settings({ game, onChange, onLoadCopy, onStartOver, onClose }: SettingsProps) {
  const text = ui.settings;
  return (
    <Sheet title={text.title} onClose={onClose}>
      {() => (
        <>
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

          <PronounSettings game={game} onChange={onChange} />
          <SavedProgress game={game} onLoadCopy={onLoadCopy} />
          <AboutSection />
          <Support />
          <StartOver onStartOver={onStartOver} />
          <DevTools game={game} onChange={onChange} />

          <a href={`${import.meta.env.BASE_URL}credits.html`}>{ui.placeholder.credits}</a>
        </>
      )}
    </Sheet>
  );
}

/** One choice for each creature the player has adopted. */
function PronounSettings({ game, onChange }: Pick<SettingsProps, "game" | "onChange">) {
  const text = ui.placeholder;
  return (
    <section>
      <h2>{text.pronouns}</h2>
      <div className="card">
        {speciesIds.map((species) => {
          const creature =
            species === game.creature.species ? game.creature : game.resting[species];
          return (
            creature && (
              <PronounPicker
                key={species}
                label={fillFor(creature, text.pronounsOf)}
                value={creature.pronouns}
                onChange={(pronouns) => onChange(setPronouns(game, species, pronouns))}
              />
            )
          );
        })}
      </div>
    </section>
  );
}

type Loading =
  | { step: "confirm"; game: Game; history: History }
  | { step: "loaded" }
  | { step: "failed"; reason: "damaged" | "newer" };

function SavedProgress({ game, onLoadCopy }: Pick<SettingsProps, "game" | "onLoadCopy">) {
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
        ? { step: "confirm", game: result.game, history: result.history }
        : { step: "failed", reason: result.reason },
    );
  }

  return (
    <section>
      <h2>{text.saveTitle}</h2>
      <div className="card">
        <p>{text.saveExplained}</p>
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
                onLoadCopy(loading.game, loading.history);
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

function AboutSection() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section>
      <h2>{ui.placeholder.aboutTitle}</h2>
      <div className="card">
        <button className="quiet-button" onClick={() => setIsOpen(true)}>
          {ui.about.title}
        </button>
      </div>
      {isOpen && <About onClose={() => setIsOpen(false)} />}
    </section>
  );
}

function Support() {
  const text = ui.placeholder;
  return (
    <section>
      <h2>{text.supportTitle}</h2>
      <div className="card">
        <p>{text.supportExplained}</p>
        <div className="buttons">
          <a className="quiet-button" href={donateUrl} target="_blank" rel="noreferrer">
            {text.support}
          </a>
          <a className="quiet-button" href={websiteUrl} target="_blank" rel="noreferrer">
            {text.website}
          </a>
        </div>
      </div>
    </section>
  );
}

function DevTools({ game, onChange }: Pick<SettingsProps, "game" | "onChange">) {
  const text = ui.placeholder;
  return (
    <section>
      <h2>{text.devTools}</h2>
      <div className="card">
        <p>{fill(text.motherlodeExplained, { coins: motherlodeCoins })}</p>
        <div className="buttons">
          <button
            className="quiet-button"
            onClick={() => {
              onChange(addMotherlode(game, Date.now()));
              if (game.sounds) playChime("sparkle");
            }}
          >
            {text.motherlode}
          </button>
          <CoinBadge coins={coinCount(game)} />
        </div>
      </div>
    </section>
  );
}

function StartOver({ onStartOver }: Pick<SettingsProps, "onStartOver">) {
  const text = ui.settings;
  const [isConfirming, setIsConfirming] = useState(false);
  return (
    <section>
      <h2>{text.startOver}</h2>
      <div className="card">
        <p>{ui.placeholder.resetExplained}</p>
        {isConfirming ? (
          <>
            <p role="alert">
              <b>{text.areYouSure}</b>
            </p>
            <div className="buttons">
              <button className="quiet-button danger" onClick={onStartOver}>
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
