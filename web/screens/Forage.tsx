import { useEffect, useEffectEvent, useLayoutEffect, useRef, type ReactNode } from "react";
import { pluckDuration, pluckSuspense } from "../engine/constants";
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
  /** Whether the player knows if they were right. Until then, nothing on the page may give it away. */
  isRevealed: boolean;
  /** The coins the statue took. */
  paid: number;
  topBar: ReactNode;
  onChoose: (choice: ForagePrompt) => void;
  /** Called once the creature is back with what was picked. */
  onReveal: () => void;
  onDone: () => void;
}

/** Where things hang on the bush, in percent of the picture, clear of the creature. */
const places = [
  { left: 43, bottom: 17 },
  { left: 64, bottom: 41 },
  { left: 86, bottom: 15 },
];
/** On the creature's head, once it's back in its spot. */
const carried = { left: 14.5, bottom: 34 };

/**
 * Press the thing that the statue's clue describes. The creature plucks it and brings it back, and
 * only then does it turn out to be ambrosia or not.
 */
export function ForageBush(props: BushProps) {
  const { game, foraging, choice, isRevealed, paid, topBar, onChoose, onReveal, onDone } = props;
  const { prompt, options } = foraging;
  const watcher = useRef<SVGGElement>(null);

  const plucked = useRef<HTMLButtonElement>(null);

  // Before the page is painted, so the thing never shows up on the creature's head too soon.
  useLayoutEffect(() => {
    if (!choice || prefersReducedMotion()) return;
    const from = places[options.indexOf(choice)]!;
    const timing = { duration: pluckDuration, easing: "ease-in-out" };
    // The picture is 360 by 240. Reaching the thing means its middle meets the creature's head.
    const there = `translate(${(from.left - carried.left) * 3.6}px, ${(carried.bottom - from.bottom - 12) * 2.4}px)`;
    watcher.current?.animate(
      [{}, { transform: there, offset: 0.4 }, { transform: there, offset: 0.55 }, {}],
      timing,
    );
    const { width, height } = plucked.current!.parentElement!.getBoundingClientRect();
    const x = ((from.left - carried.left) / 100) * width;
    const y = ((carried.bottom - from.bottom) / 100) * height;
    const onBush = `translateX(-50%) translate(${x}px, ${y}px)`;
    plucked.current!.animate(
      [{ transform: onBush }, { transform: onBush, offset: 0.55 }, { transform: "translateX(-50%)" }],
      timing,
    );
  }, [choice, options]);

  const reveal = useEffectEvent(() => {
    onReveal();
    if (prefersReducedMotion()) return;
    const isRight = choice === prompt;
    for (const element of [watcher.current, plucked.current]) {
      const still = element === plucked.current ? "translateX(-50%) " : "";
      element?.animate(
        isRight
          ? [{}, { transform: `${still}translateY(-18px)` }, {}, { transform: `${still}translateY(-8px)` }, {}]
          : [{}, { transform: `${still}translateX(-5px)` }, { transform: `${still}translateX(5px)` }, {}],
        { duration: isRight ? 600 : 300, easing: "ease-out" },
      );
    }
  });
  useEffect(() => {
    if (!choice) return;
    const timer = setTimeout(reveal, prefersReducedMotion() ? 0 : pluckDuration + pluckSuspense);
    return () => clearTimeout(timer);
  }, [choice]);

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector("dialog[open]")) return;
    const option = options[Number(event.key) - 1];
    if (option && !choice) onChoose(option);
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const markOf = (option: ForagePrompt) => {
    if (!isRevealed) return "";
    if (option === prompt) return "right";
    return option === choice ? "wrong" : "";
  };
  const stateOf = (option: ForagePrompt) => {
    if (!isRevealed || option !== choice) return null;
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
          const place = option === choice ? carried : places[i]!;
          return (
            <button
              key={option.id}
              className={`forage-item ${mark}`}
              ref={option === choice ? plucked : null}
              style={{ left: `${place.left}%`, bottom: `${place.bottom}%` }}
              // The picture in words, for anyone who can't see it. The clue is in Spanish.
              aria-label={option.english.replace(/^\S+ /, "")}
              aria-disabled={choice !== null}
              onClick={() => !choice && onChoose(option)}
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
            {isRevealed && (
              <>
                <p className={choice === prompt ? "message-right" : "message-wrong"}>
                  {choice === prompt ? text.forageRight : fillFor(game.creature, text.forageMiss)}
                </p>
                <p className="detail">{prompt.english}</p>
              </>
            )}
            <p className="detail">{fill(text.foragePaid, { coins: paid })}</p>
          </div>
          {isRevealed && (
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
