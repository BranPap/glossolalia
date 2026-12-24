import { useState } from "react";
import { BackIcon } from "../art/icons";
import { fill, languages, ui } from "../content";
import { masteredLevel, maxLevel, optionCount, stopsPerExpedition } from "../engine/constants";
import { canTurnWords, isOn, turnWords } from "../engine/parchment";
import { type Game, progressOf } from "../engine/play";
import { summarize } from "../engine/repetition";
import type { Word } from "../engine/words";
import { sentenceCount } from "./expeditions";
import "./Parchment.css";
import { Confirm, Picture } from "./parts";
import { Scry } from "./Scry";
import { canFeed, ownedSections } from "./vocabulary";

const text = ui.placeholder.parchment;

interface ParchmentProps {
  game: Game;
  onChange: (game: Game) => void;
  onDone: () => void;
}

/** Every word the player has, how well they know it, and whether it's in the game. */
export function Parchment({ game, onChange, onDone }: ParchmentProps) {
  const [view, setView] = useState<"words" | "warning" | "scry">("words");
  if (view === "scry") return <Scry language={game.language} onDone={() => setView("words")} />;

  const sections = ownedSections(game);
  const all = sections.flatMap(({ words }) => words);
  const canTurn = canTurnWords(game);
  const turn = (words: readonly Word[], on: boolean) =>
    onChange(turnWords(game, words.map(({ id }) => id), on));

  return (
    <main className="page parchment">
      <header>
        <button className="round-button" aria-label={text.back} onClick={onDone}>
          <BackIcon />
        </button>
        <h1>{text.title}</h1>
      </header>

      {canTurn && (
        <div className="card power">
          <Power game={game} />
          <div className="turn-all">
            <button
              className="quiet-button"
              disabled={all.every(({ id }) => isOn(game, id))}
              onClick={() => turn(all, true)}
            >
              {text.allOn}
            </button>
            <button
              className="quiet-button"
              disabled={!all.some(({ id }) => isOn(game, id))}
              onClick={() => turn(all, false)}
            >
              {text.allOff}
            </button>
          </div>
        </div>
      )}

      <button
        className="quiet-button"
        onClick={() => setView(game.sawScryWarning ? "scry" : "warning")}
      >
        {ui.placeholder.scry.open}
      </button>

      <div className="scroll">
        {/* When there are more languages, this heading becomes the place to switch. */}
        <h2 className="scroll-language">{languages[game.language].name}</h2>
        <p>{fill(text.learned, { ...summarize(all, progressOf(game), 0) })}</p>
        <p className="scroll-note">{canTurn ? text.explained : text.explainedIntro}</p>

        {sections.map(({ pack, words }) => {
          if (words.length === 0) return null;
          const someOn = words.some(({ id }) => isOn(game, id));
          return (
            <section key={pack.id} aria-label={pack.title}>
              <div className="scroll-pack">
                <Picture emoji={pack.emoji} />
                <h3>{pack.title}</h3>
                {canTurn && (
                  <button onClick={() => turn(words, !someOn)}>
                    {fill(someOn ? text.packOff : text.packOn, { pack: pack.title })}
                  </button>
                )}
              </div>
              <ul>
                {words.map((word) => (
                  <li key={word.id}>
                    <WordRow
                      word={word}
                      game={game}
                      onTurn={canTurn ? (on) => turn([word], on) : undefined}
                    />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {view === "warning" && (
        <Confirm
          title={ui.placeholder.scry.warningTitle}
          details={ui.placeholder.scry.warning}
          confirm={ui.placeholder.scry.warningGo}
          cancel={ui.placeholder.scry.warningCancel}
          onConfirm={() => {
            onChange({ ...game, sawScryWarning: true });
            setView("scry");
          }}
          onClose={() => setView("words")}
        />
      )}
    </main>
  );
}

/** How much the game can do with the words that are on. */
function Power({ game }: { game: Game }) {
  const count = sentenceCount(game);
  return (
    <div role="status">
      <p>
        <b className="sentence-count">{count}</b>{" "}
        {count === 1 ? text.oneSentence : text.manySentences}
      </p>
      {count < stopsPerExpedition && (
        <p className="too-few">{fill(text.tooFewSentences, { needed: stopsPerExpedition })}</p>
      )}
      {!canFeed(game) && (
        <p className="too-few">{fill(text.tooFewWords, { needed: optionCount })}</p>
      )}
    </div>
  );
}

interface WordRowProps {
  word: Word;
  game: Game;
  /** Missing while words can't be turned off. */
  onTurn?: (on: boolean) => void;
}

function WordRow({ word: { id, word, english, emoji }, game, onTurn }: WordRowProps) {
  const on = isOn(game, id);
  const level = progressOf(game)[id]?.level;
  return (
    <label className={`scroll-word ${on ? "" : "is-off"}`}>
      {emoji ? <Picture emoji={emoji} /> : <span className="picture" />}
      <span className="scroll-names">
        <b lang={languages[game.language].tag}>{word}</b>
        <span>{english}</span>
      </span>
      {level === undefined ? (
        <small>{text.notLearned}</small>
      ) : (
        <Level level={level} />
      )}
      {onTurn && (
        <input
          type="checkbox"
          role="switch"
          checked={on}
          onChange={({ target }) => onTurn(target.checked)}
        />
      )}
    </label>
  );
}

function Level({ level }: { level: number }) {
  const label = fill(text.level, { level, max: maxLevel });
  return (
    <span className="level">
      <span className="pips" role="img" aria-label={label} title={label}>
        {Array.from({ length: maxLevel }, (_, i) => (
          <i key={i} className={i < level ? "filled" : ""} />
        ))}
      </span>
      {level >= masteredLevel && <small>{text.mastered}</small>}
    </span>
  );
}
