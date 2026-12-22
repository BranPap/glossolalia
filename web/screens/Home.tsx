import { useRef, useState } from "react";
import { CoinIcon, FlameIcon, GearIcon, SwapIcon } from "../art/icons";
import { creatures, fill, languages, packs, ui } from "../content";
import { hoursAndMinutes } from "../engine/duration";
import { exclaim, greetingId } from "../engine/greeting";
import { captionAt, moodAt, sleepWindows } from "../engine/mood";
import { coinCount, type Game, progressOf } from "../engine/play";
import { type PackProgress, summarize } from "../engine/repetition";
import { isTooFull, satiationAt, timeUntilHungry } from "../engine/satiation";
import { displayedStreak } from "../engine/streak";
import { wordsIn } from "../engine/words";
import { Creatures } from "./Creatures";
import "./Home.css";
import { useNow, useSize } from "./hooks";
import { Picture, SatiationBar } from "./parts";
import { Scene } from "./Scene";
import { Settings } from "./Settings";

interface HomeProps {
  game: Game;
  isSaving: boolean;
  onChange: (game: Game) => void;
  onFeed: () => void;
}

export function Home({ game, isSaving, onChange, onFeed }: HomeProps) {
  const text = ui.home;
  const now = useNow();
  const strip = useRef<HTMLDivElement>(null);
  const stripSize = useSize(strip);
  const [showsSettings, setShowsSettings] = useState(false);
  const [showsCreatures, setShowsCreatures] = useState(false);

  const { name, species } = game.creature;
  const creature = creatures[species];
  const satiation = satiationAt(game.creature, now);
  const mood = moodAt(satiation, sleepWindows[species], now);
  const hungerTime = timeUntilHungry(game.creature, now);
  const pack = packs[game.packId]!;
  const progress = summarize(wordsIn(pack, game.language), progressOf(game), now);
  const streak = displayedStreak(game.streak, now);
  const coins = coinCount(game);

  return (
    <main className="page home">
      <header>
        <div>
          <h1>{name}</h1>
          <p>
            {fill(text.learning, {
              creature: creature.displayName,
              language: languages[game.language].name,
            })}
          </p>
        </div>
        <span className="badge" role="img" aria-label={fill(text.streak, { days: streak })}>
          <FlameIcon lit={streak > 0} />
          {streak}
        </span>
        <span className="badge" role="img" aria-label={fill(text.coins, { coins })}>
          <CoinIcon />
          {coins}
        </span>
        <button
          className="round-button"
          aria-label={text.settings}
          onClick={() => setShowsSettings(true)}
        >
          <GearIcon />
        </button>
      </header>

      {!isSaving && (
        <p className="card warning" role="alert">
          {ui.placeholder.notSaving}
        </p>
      )}

      <Scene
        species={species}
        at={now}
        face={mood}
        label={`${name}, ${mood}`}
        bottomInset={stripSize?.height}
        topLimit={52}
      >
        <Greeting game={game} asleep={mood === "sleeping"} now={now} />
        <button className="swap" onClick={() => setShowsCreatures(true)}>
          <SwapIcon />
          <span>{text.swap}</span>
        </button>
        <div className="feeding" ref={strip}>
          <p className="caption">{captionText(game, satiation, now)}</p>
          <div className="feeding-strip">
            <div>
              <p>
                <b>{fill(text.satiationPercent, { percent: Math.round(satiation) })}</b>{" "}
                <span>
                  {hungerTime === null
                    ? text.hungryNow
                    : fill(text.hungryIn, { time: hoursAndMinutes(hungerTime) })}
                </span>
              </p>
              <SatiationBar
                species={species}
                value={satiation}
                mood={mood}
                label={text.satiation}
              />
            </div>
            <button className="gold-button feed-button" onClick={onFeed}>
              {isTooFull(satiation) ? text.practise : fill(text.feed, { name })}
              <small>{roundPreview(progress)}</small>
            </button>
          </div>
        </div>
      </Scene>

      <section className="card pack" aria-label={text.pack}>
        <Picture emoji={pack.emoji} />
        <div>
          <h2>{pack.title}</h2>
          <p>
            {progress.due > 0
              ? fill(text.packDue, { count: progress.due })
              : fill(text.packWords, { count: progress.total })}
          </p>
        </div>
        <p className="count">
          <b>
            {progress.met}/{progress.total}
          </b>{" "}
          {text.wordsMet}
        </p>
        <p className="count">
          <b>{progress.mastered}</b> {text.mastered}
        </p>
      </section>

      {showsCreatures && (
        <Creatures game={game} onChange={onChange} onClose={() => setShowsCreatures(false)} />
      )}
      {showsSettings && (
        <Settings game={game} onChange={onChange} onClose={() => setShowsSettings(false)} />
      )}
    </main>
  );
}

function captionText(game: Game, satiation: number, now: number): string {
  const { name, species } = game.creature;
  const creature = creatures[species];
  const caption = captionAt(satiation, sleepWindows[species], now, {
    awake: creature.awakeCaptions.length,
    asleep: creature.asleepCaptions.length,
  });
  switch (caption.kind) {
    case "awake":
      return creature.awakeCaptions[caption.index]!;
    case "asleep":
      return creature.asleepCaptions[caption.index]!;
    default:
      return fill(ui.moods[caption.kind], {
        name,
        snackWithArticle: creature.snack.withArticle,
      });
  }
}

function roundPreview({ due, met, total }: PackProgress): string {
  if (due > 0) return due === 1 ? ui.home.oneDue : fill(ui.home.manyDue, { count: due });
  return met < total ? ui.home.learnNew : ui.home.reviewRound;
}

/** The creature says hello with a word the player has met. Tapping shows the English. */
function Greeting({ game, asleep, now }: { game: Game; asleep: boolean; now: number }) {
  const [showsEnglish, setShowsEnglish] = useState(false);
  const progress = progressOf(game);
  const id = greetingId(new Date(now).getHours(), asleep, (wordId) => wordId in progress);
  const word = wordsIn(packs.starter!, game.language).find((candidate) => candidate.id === id);
  if (!word) return null;

  const line = exclaim(word.word, game.language);
  return (
    <button
      className="greeting"
      title={ui.home.showEnglish}
      aria-expanded={showsEnglish}
      onClick={() => setShowsEnglish(!showsEnglish)}
    >
      <Picture emoji={asleep ? "💤" : "💬"} />
      <span>
        <span className="visually-hidden">
          {fill(ui.home.says, { name: game.creature.name, line: "" })}
        </span>
        <span lang={languages[game.language].tag}>{line}</span>
        {showsEnglish && <small>{word.english}</small>}
      </span>
    </button>
  );
}
