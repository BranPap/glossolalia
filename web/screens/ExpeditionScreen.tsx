import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Creature, CreatureBack } from "../art/Creature";
import { CloseIcon, CoinIcon, MarkIcon, StrikeIcon } from "../art/icons";
import { prefersReducedMotion } from "../art/motion";
import { SceneArt } from "../art/scenes/SceneArt";
import { fill, fillFor, languages, lexicon, ui } from "../content";
import { coinsPerExpedition, stopsPerExpedition, strikesAllowed } from "../engine/constants";
import {
  answerStop,
  type Expedition,
  outcomeOf,
  payForExpedition,
  type Stop,
} from "../engine/expedition";
import { type HistoryEntry, recordStop } from "../engine/history";
import { expeditionsWon, type Game } from "../engine/play";
import { playChime } from "../sound/chimes";
import "./ExpeditionScreen.css";
import { setOut } from "./expeditions";
import { useStopwatch } from "./hooks";
import { type Mark, markOptions, useReveal } from "./reveal";
import "./RoundScreen.css";

interface ExpeditionScreenProps {
  game: Game;
  onChange: (game: Game, entry?: HistoryEntry) => void;
  onDone: () => void;
}

const text = ui.placeholder.expedition;

/** An expedition, after a page that explains them the first time. */
export function ExpeditionScreen(props: ExpeditionScreenProps) {
  const { game, onChange, onDone } = props;
  if (game.sawExpeditionGuide) return <Journey {...props} />;
  return (
    <Guide
      game={game}
      onGo={() => onChange({ ...game, sawExpeditionGuide: true })}
      onLeave={onDone}
    />
  );
}

function Guide({
  game,
  onGo,
  onLeave,
}: {
  game: Game;
  onGo: () => void;
  onLeave: () => void;
}) {
  const guide = ui.placeholder.expeditionGuide;
  const { name, species, look } = game.creature;
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onLeave();
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main className="page expedition-guide">
      <div className="top-bar">
        <button className="round-button" aria-label={text.leave} onClick={onLeave}>
          <CloseIcon />
        </button>
      </div>
      <Creature species={species} face="happy" look={look} label={name} halo />
      <h1>{guide.title}</h1>
      <p>{fill(guide.intro, { language: languages[game.language].name })}</p>
      <p>{guide.task}</p>
      <p>{fill(guide.rules, { stops: stopsPerExpedition, strikes: strikesAllowed })}</p>
      {/* On small screens this is below the text, which should be seen first. */}
      <button className="gold-button" ref={focusOnArrival} onClick={onGo}>
        {guide.go}
      </button>
    </main>
  );
}

function Journey({ game, onChange, onDone }: ExpeditionScreenProps) {
  const [expedition, setExpedition] = useState(() => setOut(game));
  const [startedAt, setStartedAt] = useState(Date.now);
  /** What the player chose here. The expedition itself has already moved past the stop. */
  const [choice, setChoice] = useState<string | null>(null);
  const watcher = useRef<SVGGElement>(null);

  const { species, look } = game.creature;
  const language = languages[game.language].tag;
  const outcome = outcomeOf(expedition);
  const stopIndex = choice === null ? expedition.index : expedition.index - 1;
  const stop = expedition.stops[stopIndex];
  const isRight = choice === stop?.answer;
  const timeTaken = useStopwatch(`${startedAt} ${stopIndex}`);
  const reveal = useReveal(choice !== null);

  function choose(option: string) {
    if (choice !== null || !stop) return;
    const next = answerStop(expedition, option);
    const wasRight = option === stop.answer;
    const hasWon = outcomeOf(next) === "won";
    reveal.remember();
    setExpedition(next);
    setChoice(option);
    const at = Date.now();
    const timing = { run: startedAt, at, ms: timeTaken() };
    // Paid with the winning answer, because a web page can vanish before the last screen.
    onChange(
      hasWon ? payForExpedition(game, at) : game,
      recordStop(game, stop, option, lexicon, timing),
    );
    if (game.sounds) {
      playChime(wasRight ? "right" : "miss");
      if (hasWon) playChime("sparkle", 0.25);
    }
    if (!prefersReducedMotion()) {
      watcher.current?.animate(
        wasRight
          ? [{}, { transform: "translateY(-18px)" }, {}, { transform: "translateY(-8px)" }, {}]
          : [{}, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, {}],
        { duration: wasRight ? 600 : 300, easing: "ease-out" },
      );
    }
  }

  function goOn() {
    setChoice(null);
    window.scrollTo(0, 0); // small screens scroll down to reach the button
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Escape") return onDone();
    if (choice === null && !outcome) {
      const option = stop?.options[Number(event.key) - 1];
      if (option) choose(option);
    }
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!stop || (outcome && choice === null)) {
    return (
      <Ending
        game={game}
        expedition={expedition}
        onAgain={() => {
          setExpedition(setOut(game));
          setStartedAt(Date.now());
        }}
        onDone={onDone}
      />
    );
  }

  const stops = expedition.stops.length;
  return (
    <main className="page expedition">
      <div className="top-bar">
        <button className="round-button" aria-label={text.leave} onClick={onDone}>
          <CloseIcon />
        </button>
        <ol
          className="trail"
          role="img"
          aria-label={fill(text.stop, { stop: stopIndex + 1, stops })}
        >
          {expedition.stops.map(({ scene }, i) => (
            <li key={scene.id} className={i < stopIndex ? "passed" : i === stopIndex ? "here" : ""} />
          ))}
        </ol>
        <Strikes used={expedition.strikes} />
      </div>

      <div
        key={stop.scene.id}
        className="stop-scene"
        role="img"
        aria-label={fillFor(game.creature, text.watching)}
      >
        <SceneArt picture={stop.scene.picture}>
          <g transform="translate(-14 132) scale(0.72)">
            <g ref={watcher}>
              <CreatureBack species={species} look={look} />
            </g>
          </g>
        </SceneArt>
      </div>

      <div className="stop-question" key={stopIndex}>
        <section className="card prompt" ref={focusOnArrival} tabIndex={-1}>
          <h1 className="scene-sentence" lang={language}>
            <Sentence stop={stop} />
          </h1>
          <p className="ask">
            {stop.asked ? <AskWord word={stop.asked.id} language={language} /> : text.askSentence}
          </p>
        </section>
        <div className="options" ref={reveal.options}>
          {markOptions(stop.options, stop.answer, choice).map(({ option, number, mark }) => (
            <Option
              key={option}
              option={option}
              number={number}
              mark={mark}
              isSentence={!stop.asked}
              onChoose={choose}
            />
          ))}
        </div>
        <div className="feedback" ref={reveal.feedback}>
          <div role="status">
            {choice !== null && (
              <>
                <p className={isRight ? "message-right" : "message-wrong"}>
                  {isRight ? text.right : fill(text.miss, { answer: stop.answer })}
                </p>
                {stop.asked && <p className="detail">{stop.scene.english}</p>}
              </>
            )}
          </div>
          {choice !== null && (
            <button className="gold-button" ref={focusOnArrival} onClick={goOn}>
              {outcome ? text.finish : text.onward}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

/** Focuses something when it appears, without scrolling to it. */
const focusOnArrival = (element: HTMLElement | null) => element?.focus({ preventScroll: true });

/** The sentence, with the word in question marked. */
function Sentence({ stop: { scene, asked } }: { stop: Stop }) {
  if (!asked) return scene.sentence;
  return scene.sentence
    .split(/([\p{L}]+)/u)
    .map((piece, i) => (piece === asked.form ? <mark key={i}>{piece}</mark> : piece));
}

function AskWord({ word, language }: { word: string; language: string }) {
  const [before, after] = text.askWord.split("{word}");
  return (
    <>
      {before}
      <b lang={language}>{word}</b>
      {after}
    </>
  );
}

function Strikes({ used }: { used: number }) {
  return (
    <span
      className="badge strikes"
      role="img"
      aria-label={fill(text.strikes, { strikes: used, limit: strikesAllowed })}
    >
      {Array.from({ length: strikesAllowed }, (_, i) => (
        <StrikeIcon key={i} used={i < used} />
      ))}
    </span>
  );
}

interface OptionProps {
  option: string;
  number: number;
  mark: Mark;
  isSentence: boolean;
  onChoose: (option: string) => void;
}

function Option({ option, number, mark, isSentence, onChoose }: OptionProps) {
  return (
    <button
      className={`option ${isSentence ? "option-sentence" : ""} ${mark}`}
      aria-disabled={mark !== ""}
      onClick={() => onChoose(option)}
    >
      <kbd aria-hidden="true">{number}</kbd>
      <span>{option}</span>
      {(mark === "right" || mark === "wrong") && (
        <>
          <MarkIcon correct={mark === "right"} />
          <span className="visually-hidden">
            {mark === "right" ? ui.round.correct : ui.round.yourAnswer}
          </span>
        </>
      )}
    </button>
  );
}

interface EndingProps {
  game: Game;
  expedition: Expedition;
  onAgain: () => void;
  onDone: () => void;
}

function Ending({ game, expedition, onAgain, onDone }: EndingProps) {
  const { species, look } = game.creature;
  const hasWon = outcomeOf(expedition) === "won";
  // The win is already paid for here, so the first one counts as 1.
  const isTutorialWin = hasWon && game.tutorial !== null && expeditionsWon(game) === 1;
  const values = {
    stop: expedition.index,
    stops: expedition.stops.length,
    strikes: expedition.strikes,
    limit: strikesAllowed,
  };
  return (
    <main className="page summary">
      <div className="summary-creature">
        <Creature species={species} face={hasWon ? "happy" : "starving"} look={look} halo={hasWon} />
      </div>
      {/* The closing text says the same, so there the heading is only for screen readers. */}
      <h1 className={isTutorialWin ? "visually-hidden" : ""}>
        {fillFor(game.creature, hasWon ? text.wonTitle : text.lostTitle, values)}
      </h1>
      <p className="score">{fillFor(game.creature, hasWon ? text.won : text.lost, values)}</p>
      {hasWon && (
        <span
          className="badge"
          role="img"
          aria-label={fill(ui.summary.coins, { coins: coinsPerExpedition })}
        >
          <CoinIcon />+{coinsPerExpedition}
        </span>
      )}
      {isTutorialWin && <p className="card">{ui.summary.firstExpedition}</p>}
      <button className="gold-button" autoFocus onClick={onDone}>
        {fillFor(game.creature, ui.summary.back)}
      </button>
      {!isTutorialWin && (
        <button className="quiet-button" onClick={onAgain}>
          {text.again}
        </button>
      )}
    </main>
  );
}
