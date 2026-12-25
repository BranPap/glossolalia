import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Creature, type Face } from "../art/Creature";
import { CloseIcon, MarkIcon } from "../art/icons";
import { prefersReducedMotion } from "../art/motion";
import { facts, fill, fillFor, languages, snackCount, snackOf, tips, ui } from "../content";
import { autoAdvanceDelay, eatingDuration, snackFlightDuration } from "../engine/constants";
import { type HistoryEntry, recordFeeding } from "../engine/history";
import { moodAt, sleepWindows } from "../engine/mood";
import {
  type AnswerResult,
  beginRound,
  finishRound,
  type Game,
  playAnswer,
} from "../engine/play";
import { currentQuestion, nextQuestion, type Question } from "../engine/round";
import { satiationAt } from "../engine/satiation";
import type { Word } from "../engine/words";
import { playChime } from "../sound/chimes";
import { LinguistsTip } from "./LinguistsTip";
import { useMediaQuery, useNow, useStopwatch } from "./hooks";
import { Picture, SatiationBar } from "./parts";
import { type Mark, markOptions, useReveal } from "./reveal";
import "./RoundScreen.css";
import { Scene } from "./Scene";
import { type Flight, SnackFlight } from "./SnackFlight";
import { Summary } from "./Summary";
import { roundWords } from "./vocabulary";

interface RoundScreenProps {
  game: Game;
  onChange: (game: Game, entry?: HistoryEntry) => void;
  onDone: () => void;
}

interface Answered {
  choice: Word;
  result: AnswerResult;
}

export function RoundScreen({ game, onChange, onDone }: RoundScreenProps) {
  const text = ui.round;
  const now = useNow();
  const isWide = useMediaQuery("(min-width: 700px) and (orientation: landscape)");
  const words = roundWords(game);

  const [round, setRound] = useState(() => beginRound(game, words, Date.now(), Math.random));
  const [startedAt] = useState(Date.now);
  const [introSeen, setIntroSeen] = useState(false);
  /** The tip opens over the new word's card, and closing it leads to the question. */
  const [showsTip, setShowsTip] = useState(false);
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [totals, setTotals] = useState({ snacks: 0, coins: 0, mastered: 0 });
  const [flight, setFlight] = useState<Flight | null>(null);
  const [isEating, setIsEating] = useState(false);
  const [bites, setBites] = useState(0);
  const creatureBox = useRef<HTMLDivElement>(null);

  const question = currentQuestion(round);
  const showsIntro = question?.kind === "newWord" && !introSeen;
  const timeTaken = useStopwatch(`${round.index} ${showsIntro}`);
  const reveal = useReveal(answered !== null);
  const { name, species, look } = game.creature;

  function leaveIntro() {
    if (question && question.word.id in tips) setShowsTip(true);
    else setIntroSeen(true);
  }

  function choose(choice: Word, button: HTMLElement) {
    if (answered || !question) return;
    const at = Date.now();
    const played = playAnswer(game, round, choice, words, at, Math.random);
    const { result } = played;
    const timing = { run: startedAt, at, ms: timeTaken() };
    onChange(played.game, recordFeeding(game, round, question, choice, timing));
    reveal.remember();
    setRound(played.round);
    setAnswered({ choice, result });
    const coins = result.fillCoins + result.masteryCoins;
    setTotals({
      snacks: totals.snacks + (result.ate ? 1 : 0),
      coins: totals.coins + coins,
      mastered: totals.mastered + (result.masteryCoins > 0 ? 1 : 0),
    });
    if (result.ate && creatureBox.current && !prefersReducedMotion()) {
      setFlight({
        from: button.getBoundingClientRect(),
        to: creatureBox.current.getBoundingClientRect(),
      });
    }
    if (game.sounds) {
      playChime(result.correct ? "right" : "miss");
      if (coins > 0) playChime("sparkle", 0.25);
    }
  }

  function next() {
    const following = nextQuestion(round);
    setRound(following);
    setAnswered(null);
    setIntroSeen(false);
    if (!currentQuestion(following)) onChange(finishRound(game));
  }

  // A right answer moves on by itself; a miss waits for Next.
  const advance = useEffectEvent(next);
  useEffect(() => {
    if (!answered?.result.correct) return;
    const timer = setTimeout(advance, autoAdvanceDelay);
    return () => clearTimeout(timer);
  }, [answered]);

  // The creature eats once the snack has landed.
  useEffect(() => {
    if (totals.snacks === 0) return;
    const landing = prefersReducedMotion() ? 0 : snackFlightDuration;
    const bite = setTimeout(() => {
      setIsEating(true);
      setBites(totals.snacks);
    }, landing);
    const swallow = setTimeout(() => setIsEating(false), landing + eatingDuration);
    return () => {
      clearTimeout(bite);
      clearTimeout(swallow);
    };
  }, [totals.snacks]);

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || !question || showsTip) return;
    if (event.key === "Escape") return onDone();
    if (event.key === "Enter" && (showsIntro || answered)) {
      // Leave the close button working; anywhere else, Enter moves things along.
      if (event.target instanceof Element && event.target.closest(".round-button")) return;
      event.preventDefault();
      if (showsIntro) leaveIntro();
      else next();
    } else if (!showsIntro && !answered) {
      const option = question.options[Number(event.key) - 1];
      const button = option && document.getElementById(optionId(option));
      if (option && button) choose(option, button);
    }
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!question) {
    return (
      <Summary
        game={game}
        round={round}
        totals={totals}
        fact={facts[species][(game.roundsPlayed - 1) % facts[species].length]!}
        onDone={onDone}
      />
    );
  }

  const at = Math.max(now, game.creature.fedAt);
  const satiation = satiationAt(game.creature, at);
  const mood = moodAt(satiation, sleepWindows[species], at);
  const face: Face = isEating ? "eating" : mood;
  const snacks = snackCount(species, totals.snacks);

  return (
    <main className={`page round ${isWide ? "round-wide" : ""}`}>
      <div className="top-bar">
        <button className="round-button" aria-label={text.close} onClick={onDone}>
          <CloseIcon />
        </button>
        <progress value={round.index} max={round.questions.length} aria-hidden="true" />
        {!isWide && (
          <div className="small-creature" ref={creatureBox}>
            <Creature
              species={species}
              face={face}
              look={look}
              label={`${name}, ${face}`}
              bites={bites}
            />
            {!round.isPractice && (
              <span role="img" aria-label={fill(text.snacksThisRound, { snacks })}>
                {totals.snacks}
              </span>
            )}
          </div>
        )}
      </div>

      {isWide && (
        <aside>
          <Scene
            species={species}
            at={at}
            face={face}
            look={look}
            label={`${name}, ${face}`}
            bites={bites}
            creatureRef={creatureBox}
          />
          <div className="card">
            <h2>
              {round.isPractice ? text.practiceRound : fillFor(game.creature, text.hasEaten, { snacks })}
            </h2>
            <p className="satiation-label">
              {ui.home.satiation} <b>{Math.round(satiation)}%</b>
            </p>
            <SatiationBar species={species} value={satiation} mood={mood} label={ui.home.satiation} />
          </div>
        </aside>
      )}

      {/* A new key for each step moves focus there and starts it from the top. */}
      <div className="question" key={`${round.index} ${showsIntro}`}>
        {showsIntro ? (
          <Intro
            word={question.word}
            language={languages[game.language].tag}
            onGotIt={leaveIntro}
          />
        ) : (
          <>
            <Prompt question={question} language={languages[game.language].tag} />
            <div className="options" ref={reveal.options}>
              {markOptions(
                question.options,
                question.word,
                answered?.choice ?? null,
                (a, b) => a.id === b.id,
              ).map(({ option, number, mark }) => (
                <Option
                  key={option.id}
                  option={option}
                  number={number}
                  mark={mark}
                  question={question}
                  language={languages[game.language].tag}
                  onChoose={choose}
                />
              ))}
            </div>
            <div className="feedback" ref={reveal.feedback}>
              <div role="status">
                {answered && <Feedback game={game} question={question} result={answered.result} />}
              </div>
              {answered && !answered.result.correct && (
                <button className="gold-button" ref={focusOnArrival} onClick={next}>
                  {text.next}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {showsTip && (
        <LinguistsTip
          wordId={question.word.id}
          onClose={() => {
            setShowsTip(false);
            setIntroSeen(true);
          }}
        />
      )}
      {flight && <SnackFlight species={species} {...flight} onLanded={() => setFlight(null)} />}
    </main>
  );
}

const optionId = (option: Word) => `option-${option.id}`;

/** Focuses something when it appears, so a screen reader reads each new step. */
const focusOnArrival = (element: HTMLElement | null) => element?.focus({ preventScroll: true });

function Intro({
  word,
  language,
  onGotIt,
}: {
  word: Word;
  language: string;
  onGotIt: () => void;
}) {
  return (
    <section className="card prompt" ref={focusOnArrival} tabIndex={-1}>
      <p className="tag">{ui.round.newWord}</p>
      {word.emoji && <Picture emoji={word.emoji} />}
      <h1 className="target-word" lang={language}>
        {word.word}
      </h1>
      <p className="meaning">{word.english}</p>
      <button className="gold-button" onClick={onGotIt}>
        {ui.round.gotIt}
      </button>
    </section>
  );
}

function Prompt({ question, language }: { question: Question; language: string }) {
  const { word, direction, kind } = question;
  return (
    <section className="card prompt" ref={focusOnArrival} tabIndex={-1}>
      {kind === "retry" && <p className="tag">{ui.round.secondTry}</p>}
      <p className="ask">{ui.round[direction]}</p>
      {direction === "meaningFirst" && (
        <h1 className="target-word" lang={language}>
          {word.word}
        </h1>
      )}
      {direction === "englishFirst" && (
        <>
          {word.emoji && <Picture emoji={word.emoji} />}
          <h1>{word.english}</h1>
        </>
      )}
      {direction === "pictureFirst" && (
        <Picture emoji={word.emoji} label={fill(ui.round.picture, { emoji: word.emoji })} />
      )}
    </section>
  );
}

/** What an option says: English when the question shows the new language, and the reverse. */
const optionText = (option: Word, question: Question) =>
  question.direction === "meaningFirst" ? option.english : option.word;

interface OptionProps {
  option: Word;
  number: number;
  question: Question;
  language: string;
  mark: Mark;
  onChoose: (option: Word, button: HTMLElement) => void;
}

function Option({ option, number, question, language, mark, onChoose }: OptionProps) {
  const isEnglish = question.direction === "meaningFirst";
  return (
    <button
      id={optionId(option)}
      className={`option ${mark}`}
      aria-disabled={mark !== ""}
      onClick={(event) => onChoose(option, event.currentTarget)}
    >
      <kbd aria-hidden="true">{number}</kbd>
      {isEnglish && option.emoji && <Picture emoji={option.emoji} />}
      <span lang={isEnglish ? undefined : language}>{optionText(option, question)}</span>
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

function Feedback({
  game,
  question,
  result,
}: {
  game: Game;
  question: Question;
  result: AnswerResult;
}) {
  const text = ui.round;
  const { species } = game.creature;
  const details = [
    result.comesBack && text.comesBack,
    result.fillCoins > 0 && fillFor(game.creature, text.full, { coins: result.fillCoins }),
    result.masteryCoins > 0 &&
      fill(text.wordMastered, { word: question.word.word, coins: result.masteryCoins }),
  ].filter((detail) => typeof detail === "string");

  let message: string;
  if (!result.correct) {
    message = fill(text.miss, { answer: optionText(question.word, question) });
  } else if (result.ate) {
    message = fillFor(game.creature, text.ate, {
      snackWithArticle: snackOf(species).withArticle,
    });
  } else {
    message = result.snack > 0 ? fillFor(game.creature, text.tooFull) : text.practiceRight;
  }
  return (
    <>
      <p className={result.correct ? "message-right" : "message-wrong"}>{message}</p>
      {details.length > 0 && <p className="detail">{details.join(" · ")}</p>}
    </>
  );
}
