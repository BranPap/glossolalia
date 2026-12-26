import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Creature, CreatureBack } from "../art/Creature";
import { CloseIcon, CoinIcon, MarkIcon, StrikeIcon } from "../art/icons";
import { prefersReducedMotion } from "../art/motion";
import { SceneArt } from "../art/scenes/SceneArt";
import { fill, fillFor, languages, lexicon, ui } from "../content";
import { expeditionCoinsLeft } from "../engine/coins";
import {
  dailyExpeditionCoins,
  stopsPerExpedition,
  stopsPerRegion,
  strikesAllowed,
} from "../engine/constants";
import {
  answerStop,
  bagOf,
  coinsForRegion,
  type Expedition,
  goHome,
  outcomeOf,
  payForExpedition,
  regionsDone,
  type Stop,
} from "../engine/expedition";
import { canForage, eatAmbrosia, type Foraging, type ForagePrompt, hasForaged, payStatue } from "../engine/forage";
import { type HistoryEntry, recordForaging, recordStop } from "../engine/history";
import { coinCount, expeditionsWon, type Game } from "../engine/play";
import { playChime } from "../sound/chimes";
import "./ExpeditionScreen.css";
import { goOnward, hasRegions, setOut, startForaging } from "./expeditions";
import { ForageBush, forageCostText, StatueDeal } from "./Forage";
import { useNow, useStopwatch } from "./hooks";
import { Confirm } from "./parts";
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
      <p>
        {hasRegions(game)
          ? fill(guide.regionRules, { stops: stopsPerRegion, strikes: strikesAllowed })
          : fill(guide.rules, { stops: stopsPerExpedition, strikes: strikesAllowed })}
      </p>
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
  /** The coins this expedition paid, which the day's limit can make fewer than the bag held. */
  const [paid, setPaid] = useState(0);
  const [asksToLeave, setAsksToLeave] = useState(false);
  /**
   * The foraging on screen. `paid` is null until the statue is paid. A right `choice` only takes
   * the strike away once it's revealed.
   */
  const [foraging, setForaging] = useState<
    (Foraging & { paid: number | null; choice: ForagePrompt | null; isRevealed: boolean }) | null
  >(null);
  const watcher = useRef<SVGGElement>(null);

  const { species, look } = game.creature;
  const language = languages[game.language].tag;
  const outcome = outcomeOf(expedition);
  const stopIndex = choice === null ? expedition.index : expedition.index - 1;
  const stop = expedition.stops[stopIndex];
  const isRight = choice === stop?.answer;
  const timeTaken = useStopwatch(`${startedAt} ${stopIndex} ${expedition.stops.length} ${foraging?.paid}`);
  const reveal = useReveal(choice !== null);
  const bag = bagOf(expedition);
  const hasBagToLose = expedition.hasRegions && bag > 0 && outcome !== "lost" && outcome !== "won";

  /** The game after the bag is paid out. */
  function bringHome(at: number, bag: number): Game {
    const after = payForExpedition(game, at, bag);
    setPaid(coinCount(after) - coinCount(game));
    return after;
  }

  function leave() {
    if (hasBagToLose) setAsksToLeave(true);
    else onDone();
  }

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
      hasWon ? bringHome(at, bagOf(next)) : game,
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

  function payForClue() {
    if (!foraging || foraging.paid !== null) return;
    const next = payStatue(expedition, Math.random);
    setExpedition(next);
    setForaging({ ...foraging, paid: next.spent - expedition.spent });
  }

  function chooseForaged(option: ForagePrompt) {
    if (!foraging || foraging.choice) return;
    setForaging({ ...foraging, choice: option });
    const timing = { run: startedAt, at: Date.now(), ms: timeTaken() };
    onChange(game, recordForaging(game, foraging, option, lexicon, timing));
  }

  /** The strike and the sound wait for this, so they don't give the answer away. */
  function revealForaged() {
    if (!foraging || foraging.isRevealed) return;
    const wasRight = foraging.choice === foraging.prompt;
    if (wasRight) setExpedition(eatAmbrosia(expedition));
    setForaging({ ...foraging, isRevealed: true });
    if (game.sounds) playChime(wasRight ? "right" : "miss");
  }

  function goOn() {
    setChoice(null);
    window.scrollTo(0, 0); // small screens scroll down to reach the button
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || asksToLeave) return;
    if (event.key === "Escape") {
      event.preventDefault(); // or the same press closes the question it opens
      return leave();
    }
    if (choice === null && !outcome && !foraging) {
      const option = stop?.options[Number(event.key) - 1];
      if (option) choose(option);
    }
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const leaveQuestion = asksToLeave && (
    <Confirm
      title={text.leaveTitle}
      details={fill(text.leaveDetails, { coins: bag })}
      confirm={text.leaveConfirm}
      cancel={text.leaveCancel}
      onConfirm={onDone}
      onClose={() => setAsksToLeave(false)}
    />
  );

  if (foraging) {
    const { paid, choice, isRevealed } = foraging;
    const topBar = (
      <div className="top-bar forage-bar">
        <button className="round-button" aria-label={text.leave} onClick={leave}>
          <CloseIcon />
        </button>
        <Bag coins={bag} />
        <Strikes used={expedition.strikes} />
      </div>
    );
    const goBack = () => setForaging(null);
    return (
      <>
        {paid === null ? (
          <StatueDeal game={game} bag={bag} topBar={topBar} onPay={payForClue} onBack={goBack} />
        ) : (
          <ForageBush
            game={game}
            foraging={foraging}
            choice={choice}
            isRevealed={isRevealed}
            paid={paid}
            topBar={topBar}
            onChoose={chooseForaged}
            onReveal={revealForaged}
            onDone={goBack}
          />
        )}
        {leaveQuestion}
      </>
    );
  }

  if (outcome === "regionEnd" && choice === null) {
    return (
      <>
        <RegionEnd
          game={game}
          expedition={expedition}
          onHome={() => {
            onChange(bringHome(Date.now(), bag));
            setExpedition(goHome(expedition));
            if (game.sounds) playChime("sparkle");
          }}
          onForage={() => {
            const found = startForaging(game);
            if (found) setForaging({ ...found, paid: null, choice: null, isRevealed: false });
          }}
          onKeepGoing={() => {
            setExpedition(goOnward(game, expedition));
            window.scrollTo(0, 0);
          }}
        />
        {leaveQuestion}
      </>
    );
  }

  if (!stop || (outcome && choice === null)) {
    return (
      <Ending
        game={game}
        expedition={expedition}
        paid={paid}
        onAgain={() => {
          setPaid(0);
          setExpedition(setOut(game));
          setStartedAt(Date.now());
        }}
        onDone={onDone}
      />
    );
  }

  // With regions, the trail shows only the one the player is in.
  const stops = expedition.hasRegions ? stopsPerRegion : expedition.stops.length;
  const region = Math.floor(stopIndex / stops);
  const stopInRegion = stopIndex - region * stops;
  const trail = expedition.stops.slice(region * stops, (region + 1) * stops);
  return (
    <main className="page expedition">
      <div className="top-bar">
        <button className="round-button" aria-label={text.leave} onClick={leave}>
          <CloseIcon />
        </button>
        <ol
          className="trail"
          role="img"
          aria-label={fill(text.stop, { stop: stopInRegion + 1, stops })}
        >
          {trail.map(({ scene }, i) => (
            <li key={scene.id} className={i < stopInRegion ? "passed" : i === stopInRegion ? "here" : ""} />
          ))}
        </ol>
        {expedition.hasRegions && <Bag coins={bag} />}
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
          {expedition.hasRegions && <p className="tag">{fill(text.region, { region: region + 1 })}</p>}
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
      {leaveQuestion}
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

function Bag({ coins }: { coins: number }) {
  return (
    <span className="badge" role="img" aria-label={fill(text.bag, { coins })}>
      <CoinIcon />
      {coins}
    </span>
  );
}

interface RegionEndProps {
  game: Game;
  expedition: Expedition;
  onHome: () => void;
  onForage: () => void;
  onKeepGoing: () => void;
}

/** Go home with the bag, risk it in another region, or first pay some of it to win back a strike. */
function RegionEnd({ game, expedition, onHome, onForage, onKeepGoing }: RegionEndProps) {
  const { species, look } = game.creature;
  const region = regionsDone(expedition);
  const bag = bagOf(expedition);
  const limit = dailyExpeditionCoins;
  const left = expeditionCoinsLeft(game.coins, useNow());
  const next = { region: region + 1, coins: Math.min(coinsForRegion(region + 1), left - bag) };
  const [knowsEnough] = useState(() => startForaging(game) !== null);
  const forageNote = hasForaged(expedition)
    ? text.foragedAlready
    : expedition.strikes === 0
      ? text.forageUnneeded
      : fill(text.forageFor, { coins: forageCostText(bag) });
  return (
    <main className="page summary">
      <div className="summary-creature">
        <Creature species={species} face="happy" look={look} halo />
      </div>
      {/* Focused instead of a button, so pressing Enter twice at the last stop can't choose. */}
      <h1 ref={focusOnArrival} tabIndex={-1}>
        {fill(text.regionDone, { region })}
      </h1>
      <div className="region-badges">
        <Bag coins={bag} />
        <Strikes used={expedition.strikes} />
      </div>
      <p className="score">
        {fill(text.regionStrikes, { strikes: expedition.strikes, limit: strikesAllowed })}
      </p>
      <div className="region-choice">
        <button className="gold-button" onClick={onHome}>
          {text.headHome}
          <small>
            {left === 0
              ? fill(text.headHomeWithout, { limit })
              : fill(bag > left ? text.headHomeCapped : text.headHomeWith, { coins: Math.min(bag, left), bag, limit })}
          </small>
        </button>
        {knowsEnough && (
          <button className="gold-button keep-going" disabled={!canForage(expedition)} onClick={onForage}>
            {text.forage}
            <small>{forageNote}</small>
          </button>
        )}
        <button className="gold-button keep-going" onClick={onKeepGoing}>
          {text.keepGoing}
          <small>{next.coins > 0 ? fill(text.keepGoingFor, next) : text.keepGoingPractice}</small>
        </button>
      </div>
    </main>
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
  paid: number;
  onAgain: () => void;
  onDone: () => void;
}

function Ending({ game, expedition, paid, onAgain, onDone }: EndingProps) {
  const { species, look } = game.creature;
  const hasWon = outcomeOf(expedition) === "won";
  // The win is already paid for here, so the first one counts as 1.
  const isTutorialWin = hasWon && game.tutorial !== null && expeditionsWon(game) === 1;
  const bag = bagOf(expedition);
  const values = {
    regions: regionsDone(expedition),
    stop: expedition.index,
    stops: expedition.stops.length,
    strikes: expedition.strikes,
    limit: strikesAllowed,
  };
  const [wonText, lostText] = expedition.hasRegions
    ? [text.regionsWon, text.regionsLost]
    : [text.won, text.lost];
  return (
    <main className="page summary">
      <div className="summary-creature">
        <Creature species={species} face={hasWon ? "happy" : "starving"} look={look} halo={hasWon} />
      </div>
      {/* The closing text says the same, so there the heading is only for screen readers. */}
      <h1 className={isTutorialWin ? "visually-hidden" : ""}>
        {fillFor(game.creature, hasWon ? text.wonTitle : text.lostTitle, values)}
      </h1>
      <p className="score">{fillFor(game.creature, hasWon ? wonText : lostText, values)}</p>
      {hasWon && paid > 0 && (
        <span className="badge" role="img" aria-label={fill(ui.summary.coins, { coins: paid })}>
          <CoinIcon />+{paid}
        </span>
      )}
      {hasWon && paid < bag && (
        <p className="detail">{fill(text.overLimit, { bag, limit: dailyExpeditionCoins })}</p>
      )}
      {!hasWon && bag > 0 && <p className="detail">{fill(text.bagLost, { coins: bag })}</p>}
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
