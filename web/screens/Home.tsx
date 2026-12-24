import { useRef, useState } from "react";
import { Creature } from "../art/Creature";
import { CoinIcon, FlameIcon, ForwardIcon, GearIcon, SwapIcon } from "../art/icons";
import {
  creatures,
  fill,
  fillFor,
  languages,
  packs,
  snackOf,
  ui,
} from "../content";
import { hoursAndMinutes } from "../engine/duration";
import { exclaim, greetingId } from "../engine/greeting";
import { captionAt, moodAt, sleepWindows } from "../engine/mood";
import { isOn } from "../engine/parchment";
import { coinCount, type Game, isIntro, progressOf } from "../engine/play";
import { type PackProgress, summarize } from "../engine/repetition";
import { isTooFull, satiationAt, timeUntilHungry } from "../engine/satiation";
import { displayedStreak } from "../engine/streak";
import { arePacksLocked, isParchmentLocked, markSeen, newestPack, tutorialStep, type TutorialStep } from "../engine/tutorial";
import { wordsIn } from "../engine/words";
import { Creatures } from "./Creatures";
import { canSetOut, expeditionTheme, isHeldBack } from "./expeditions";
import "./Home.css";
import { useNow, useSize } from "./hooks";
import { Packs } from "./Packs";
import { Picture, SatiationBar } from "./parts";
import { Scene } from "./Scene";
import { Settings, type SettingsProps } from "./Settings";
import type { ShopTab } from "./Shop";
import { Spotlight, type SpotlightTarget } from "./Spotlight";
import { canFeed, packWordsOn, roundWords } from "./vocabulary";

interface HomeProps {
  game: Game;
  isSaving: boolean;
  onChange: (game: Game) => void;
  onFeed: () => void;
  onExpedition: () => void;
  onParchment: () => void;
  onShop: (tab: ShopTab) => void;
  onLoadCopy: SettingsProps["onLoadCopy"];
  onStartOver: () => void;
}

const tutorialTargets: Record<TutorialStep, SpotlightTarget> = {
  feed: "feed",
  swapPacks: "packs",
  feedMore: "feed",
  expedition: "expedition",
  coins: "feed",
  cap: "shop",
  starterPack: "shop",
  switchPack: "packs",
  parchment: "parchment",
};

function tipFor(step: TutorialStep, game: Game) {
  const tips = ui.placeholder.tutorial;
  if (step !== "cap" && step !== "starterPack") return tips[step];
  return newestPack(game) || game.ownedItems.length > 0 ? tips.secondBuy : tips.firstBuy;
}

export function Home({
  game,
  isSaving,
  onChange,
  onFeed,
  onExpedition,
  onParchment,
  onShop,
  onLoadCopy,
  onStartOver,
}: HomeProps) {
  const text = ui.home;
  const now = useNow();
  const strip = useRef<HTMLDivElement>(null);
  const stripSize = useSize(strip);
  const [showsSettings, setShowsSettings] = useState(false);
  const [showsCreatures, setShowsCreatures] = useState(false);
  const [showsPacks, setShowsPacks] = useState(false);

  const { name, species, look } = game.creature;
  const creature = creatures[species];
  const satiation = satiationAt(game.creature, now);
  const mood = moodAt(satiation, sleepWindows[species], now);
  const hungerTime = timeUntilHungry(game.creature, now);
  const pack = packs[game.packId]!;
  const progress = summarize(wordsIn(pack, game.language), progressOf(game), now);
  const due = summarize(packWordsOn(game), progressOf(game), now).due;
  const canPlay = canFeed(game);
  const streak = displayedStreak(game.streak, now);
  const coins = coinCount(game);

  const step = tutorialStep(game);
  const target = step && tutorialTargets[step];
  const newPackTitle = packs[newestPack(game) ?? game.packId]!.title;
  const hasSheetOpen = showsSettings || showsCreatures || showsPacks;
  /** Using what a spotlight points at counts as having seen it. */
  const use = (used: SpotlightTarget, action: () => void) => () => {
    if (step && used === target) onChange(markSeen(game, step));
    action();
  };
  const pulse = (candidate: SpotlightTarget) => (candidate === target ? "pulse" : "");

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
        <button
          className={`badge ${pulse("shop")}`}
          data-spotlight="shop"
          aria-label={fill(isIntro(game) ? ui.placeholder.shopLocked : text.shop, { coins })}
          disabled={isIntro(game)}
          onClick={use("shop", () => onShop(step === "starterPack" ? "packs" : "dressUp"))}
        >
          <CoinIcon />
          {coins}
          {isIntro(game) ? <Picture emoji="🔒" /> : <ForwardIcon />}
        </button>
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
        look={look}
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
            <button
              className={`gold-button feed-button ${pulse("feed")}`}
              data-spotlight="feed"
              disabled={step === "swapPacks" || (step === "expedition" && canSetOut(game))}
              onClick={canPlay ? use("feed", onFeed) : onParchment}
            >
              {isTooFull(satiation) ? text.practise : fillFor(game.creature, text.feed)}
              <small>
                {canPlay
                  ? roundPreview(summarize(roundWords(game), progressOf(game), now))
                  : ui.placeholder.parchment.feedLocked}
              </small>
            </button>
          </div>
        </div>
      </Scene>

      <button
        className={`card set-out ${pulse("expedition")}`}
        data-spotlight="expedition"
        disabled={!canSetOut(game) && !isHeldBack(game)}
        onClick={isHeldBack(game) ? onParchment : use("expedition", onExpedition)}
      >
        <span>
          <b>{ui.placeholder.expedition.setOut}</b>
          <small>{expeditionTheme(game)}</small>
        </span>
        {canSetOut(game) ? <ForwardIcon /> : <Picture emoji="🔒" />}
      </button>

      <button
        className={`card pack ${pulse("packs")}`}
        data-spotlight="packs"
        disabled={arePacksLocked(game)}
        onClick={use("packs", () => setShowsPacks(true))}
      >
        <Picture emoji={pack.emoji} />
        <span className="pack-name">
          <b>{pack.title}</b>
          <small>
            {due > 0
              ? fill(text.packDue, { count: due })
              : fill(text.packWords, { count: progress.total })}
          </small>
        </span>
        <span className="count">
          <b>
            {progress.met}/{progress.total}
          </b>{" "}
          {text.wordsMet}
        </span>
        <span className="count">
          <b>{progress.mastered}</b> {text.mastered}
        </span>
        {arePacksLocked(game) ? <Picture emoji="🔒" /> : <ForwardIcon />}
      </button>

      <button
        className={`card open-parchment ${pulse("parchment")}`}
        data-spotlight="parchment"
        disabled={isParchmentLocked(game)}
        onClick={use("parchment", onParchment)}
      >
        <Picture emoji="📜" />
        <span>
          <b>{ui.placeholder.parchment.title}</b>
          {isParchmentLocked(game) && <small>{ui.placeholder.locked}</small>}
        </span>
        {isParchmentLocked(game) ? <Picture emoji="🔒" /> : <ForwardIcon />}
      </button>

      {showsCreatures && (
        <Creatures
          game={game}
          onChange={onChange}
          onClose={() => setShowsCreatures(false)}
          onFindFriends={() => onShop("friends")}
        />
      )}
      {showsPacks && (
        <Packs
          game={game}
          now={now}
          onChange={onChange}
          onClose={() => setShowsPacks(false)}
          onShop={() => onShop("packs")}
        />
      )}
      {showsSettings && (
        <Settings
          game={game}
          onChange={onChange}
          onLoadCopy={onLoadCopy}
          onStartOver={onStartOver}
          onClose={() => setShowsSettings(false)}
        />
      )}
      {step && target && !game.tutorial?.seen.includes(step) && !hasSheetOpen && (
        <Spotlight
          key={step}
          target={target}
          speaker={<Creature species={species} face="happy" look={look} />}
          title={fillFor(game.creature, tipFor(step, game).title, {
            pack: newPackTitle,
          })}
          onGotIt={() => onChange(markSeen(game, step))}
        >
          {fillFor(game.creature, tipFor(step, game).body)}
        </Spotlight>
      )}
    </main>
  );
}

function captionText(game: Game, satiation: number, now: number): string {
  const { species } = game.creature;
  const creature = creatures[species];
  const { food, withArticle: snackWithArticle } = snackOf(species);
  const caption = captionAt(satiation, sleepWindows[species], now, {
    awake: creature.awakeCaptions.length,
    asleep: creature.asleepCaptions.length,
  });
  switch (caption.kind) {
    case "awake":
      return fillFor(game.creature, creature.awakeCaptions[caption.index]!, { food });
    case "asleep":
      return fillFor(game.creature, creature.asleepCaptions[caption.index]!, { food });
    default:
      return fillFor(game.creature, ui.moods[caption.kind], {
        snackWithArticle,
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
  const id = greetingId(
    new Date(now).getHours(),
    asleep,
    (wordId) => wordId in progress && isOn(game, wordId),
  );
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
          {fillFor(game.creature, ui.home.says, { line: "" })}
        </span>
        <span lang={languages[game.language].tag}>{line}</span>
        {showsEnglish && <small>{word.english}</small>}
      </span>
    </button>
  );
}
