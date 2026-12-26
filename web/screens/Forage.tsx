import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { CreatureBack } from "../art/Creature";
import { MarkIcon } from "../art/icons";
import { prefersReducedMotion } from "../art/motion";
import { Clearing, ForageItem } from "../art/scenes/ForageArt";
import { fill, fillFor, languages, ui } from "../content";
import { type Foraging, type ForagePrompt, forageRange } from "../engine/forage";
import type { Game } from "../engine/play";
import "./Forage.css";

const text = ui.placeholder.expedition;

/** "2 to 6", or "1" when that's all it can be. */
export function forageCostText(bag: number): string {
  const { min, max } = forageRange(bag);
  return min === max ? String(min) : fill(text.forageRange, { min, max });
}

interface StatueProps {
  game: Game;
  bag: number;
  topBar: ReactNode;
  onPay: () => void;
  onBack: () => void;
}

/** The deal: some coins for a clue. */
export function StatueDeal({ game, bag, topBar, onPay, onBack }: StatueProps) {
  return (
    <main className="page expedition">
      {topBar}
      <div className="stop-scene" role="img" aria-label={text.statue}>
        <Clearing shows="statue">
          <Watcher game={game} />
        </Clearing>
      </div>
      <div className="stop-question">
        <section className="card prompt" ref={focusOnArrival} tabIndex={-1}>
          <p className="tag">{text.forage}</p>
          <h1 className="scene-sentence">{text.statueOffer}</h1>
          <p className="ask">{text.statueTerms}</p>
        </section>
        <div className="region-choice">
          <button className="gold-button" onClick={onPay}>
            {text.statuePay}
            <small>{fill(text.statuePrice, { coins: forageCostText(bag), bag })}</small>
          </button>
          <button className="quiet-button" onClick={onBack}>
            {text.forageDone}
          </button>
        </div>
      </div>
    </main>
  );
}

interface BushProps {
  game: Game;
  foraging: Foraging;
  /** What the player pressed, or null while the question is open. */
  choice: ForagePrompt | null;
  /** The coins the statue took. */
  paid: number;
  topBar: ReactNode;
  onChoose: (choice: ForagePrompt) => void;
  onDone: () => void;
}

/** Where things hang on the bush, in percent of the picture, clear of the creature. */
const places = [
  { left: 43, bottom: 17 },
  { left: 64, bottom: 41 },
  { left: 86, bottom: 15 },
];

/** Press the thing that the statue's clue describes. */
export function ForageBush({ game, foraging, choice, paid, topBar, onChoose, onDone }: BushProps) {
  const { prompt, options } = foraging;
  const watcher = useRef<SVGGElement>(null);

  function choose(option: ForagePrompt) {
    if (choice) return;
    onChoose(option);
    if (prefersReducedMotion()) return;
    // A leap at what was picked, to bite it.
    const { left, bottom } = places[options.indexOf(option)]!;
    const there = `translate(${left * 3.6 - 62}px, ${-bottom * 2.4 + 4}px)`;
    watcher.current?.animate([{}, { transform: there, offset: 0.4 }, { transform: there, offset: 0.6 }, {}], {
      duration: 900,
      easing: "ease-in-out",
    });
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector("dialog[open]")) return;
    const option = options[Number(event.key) - 1];
    if (option) choose(option);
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
  const stateOf = (option: ForagePrompt) => {
    if (option !== choice) return null;
    return option === prompt ? "found" : "bitten";
  };
  return (
    <main className="page expedition">
      {topBar}
      <div className="stop-scene forage-scene">
        <Clearing shows="bush">
          <g ref={watcher}>
            <Watcher game={game} />
          </g>
        </Clearing>
        {options.map((option, i) => {
          const mark = markOf(option);
          return (
            <button
              key={option.id}
              className={`forage-item ${mark}`}
              style={{ left: `${places[i]!.left}%`, bottom: `${places[i]!.bottom}%` }}
              // The picture in words, for anyone who can't see it. The clue is in Spanish.
              aria-label={option.english.replace(/^\S+ /, "")}
              aria-disabled={choice !== null}
              onClick={() => choose(option)}
            >
              <ForageItem part={option.picture} state={stateOf(option)} />
              {mark && <MarkIcon correct={mark === "right"} />}
            </button>
          );
        })}
      </div>
      <div className="stop-question">
        <section className="card prompt" ref={focusOnArrival} tabIndex={-1}>
          <p className="tag">{text.forageClue}</p>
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
                  {choice === prompt ? text.forageRight : fillFor(game.creature, text.forageMiss)}
                </p>
                <p className="detail">{prompt.english}</p>
              </>
            )}
            <p className="detail">{fill(text.foragePaid, { coins: paid })}</p>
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

function Watcher({ game: { creature } }: { game: Game }) {
  return (
    <g transform="translate(-14 132) scale(0.72)">
      <CreatureBack species={creature.species} look={creature.look} />
    </g>
  );
}

const focusOnArrival = (element: HTMLElement | null) => element?.focus({ preventScroll: true });
