import { useEffect, useEffectEvent, type ReactNode } from "react";
import { CreatureBack } from "../art/Creature";
import { MarkIcon } from "../art/icons";
import { ForageGround, ForageItem } from "../art/scenes/ForageArt";
import { fill, languages, ui } from "../content";
import type { Foraging, ForagePrompt } from "../engine/forage";
import type { Game } from "../engine/play";
import "./Forage.css";

interface ForageProps {
  game: Game;
  foraging: Foraging;
  /** What the player pressed, or null while the question is open. */
  choice: ForagePrompt | null;
  /** How many coins fell out, once there's a choice. */
  dropped: number;
  topBar: ReactNode;
  onChoose: (choice: ForagePrompt) => void;
  onDone: () => void;
}

const text = ui.placeholder.expedition;
/** Across the picture, from 0 to 100, clear of the creature that watches. */
const places = [40, 64, 88];

/** Press the thing the prompt describes. */
export function Forage({ game, foraging, choice, dropped, topBar, onChoose, onDone }: ForageProps) {
  const { prompt, options } = foraging;
  const { species, look } = game.creature;
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || choice) return;
    if (document.querySelector("dialog[open]")) return;
    const option = options[Number(event.key) - 1];
    if (option) onChoose(option);
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const markOf = (option: ForagePrompt) => {
    if (!choice) return "";
    if (option === prompt) return "right";
    return option === choice ? "wrong" : "";
  };
  return (
    <main className="page expedition">
      {topBar}
      <div className="stop-scene forage-scene">
        <ForageGround>
          <g transform="translate(-14 132) scale(0.72)">
            <CreatureBack species={species} look={look} />
          </g>
        </ForageGround>
        {options.map((option, i) => {
          const mark = markOf(option);
          return (
            <button
              key={option.id}
              className={`forage-item ${mark}`}
              style={{ left: `${places[i]}%` }}
              // The picture in words, for anyone who can't see it. The prompt is in Spanish.
              aria-label={option.english.replace(/^\S+ /, "")}
              aria-disabled={choice !== null}
              onClick={() => !choice && onChoose(option)}
            >
              <ForageItem part={option.picture} />
              {mark && <MarkIcon correct={mark === "right"} />}
            </button>
          );
        })}
      </div>
      <div className="stop-question">
        <section className="card prompt" ref={focusOnArrival} tabIndex={-1}>
          <p className="tag">{text.forage}</p>
          <h1 className="scene-sentence" lang={languages[game.language].tag}>
            {prompt.sentence}
          </h1>
          <p className="ask">{text.forageAsk}</p>
        </section>
        <div className="feedback">
          <div role="status">
            {choice && (
              <>
                <p className={choice === prompt ? "message-right" : "message-wrong"}>
                  {choice === prompt ? text.forageRight : text.forageMiss}
                </p>
                <p className="detail">{prompt.english}</p>
                <p className="detail">{fill(text.forageDropped, { coins: dropped })}</p>
              </>
            )}
          </div>
          {choice && (
            <button className="gold-button" ref={focusOnArrival} onClick={onDone}>
              {text.forageDone}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

const focusOnArrival = (element: HTMLElement | null) => element?.focus({ preventScroll: true });
