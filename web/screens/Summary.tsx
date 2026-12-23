import { Creature } from "../art/Creature";
import { CoinIcon } from "../art/icons";
import { creatures, fill, fillFor, snackCount, ui } from "../content";
import { coinsPerMastery } from "../engine/constants";
import { hoursAndMinutes } from "../engine/duration";
import { moodAt, sleepWindows } from "../engine/mood";
import type { Game } from "../engine/play";
import type { Round } from "../engine/round";
import { satiationAt, timeUntilHungry } from "../engine/satiation";
import { useNow } from "./hooks";
import { SatiationBar } from "./parts";

interface SummaryProps {
  game: Game;
  round: Round;
  totals: { snacks: number; coins: number; mastered: number };
  fact: string;
  onDone: () => void;
}

export function Summary({ game, round, totals, fact, onDone }: SummaryProps) {
  const text = ui.summary;
  const now = useNow();
  const { name, species, look } = game.creature;
  const satiation = satiationAt(game.creature, now);
  const hungerTime = timeUntilHungry(game.creature, now);
  const face = totals.snacks > 0 || round.isPractice ? "happy" : "hungry";

  let title: string;
  if (round.isPractice) title = text.practiceDone;
  else if (totals.snacks === 0) title = fillFor(game.creature, text.noSnack);
  else {
    title = fillFor(game.creature, text.ate, {
      snacks: snackCount(creatures[species], totals.snacks),
    });
  }

  return (
    <main className="page summary">
      <div className="summary-creature">
        <Creature species={species} face={face} look={look} label={`${name}, ${face}`} halo />
      </div>
      <h1>{title}</h1>
      <p className="score">
        {fill(text.score, { right: round.right, answered: round.answered })}
      </p>
      {totals.coins > 0 && (
        <span className="badge" role="img" aria-label={fill(text.coins, { coins: totals.coins })}>
          <CoinIcon />+{totals.coins}
        </span>
      )}
      {totals.mastered > 0 && (
        <p className="mastered">
          {fill(totals.mastered === 1 ? text.oneMastered : text.manyMastered, {
            count: totals.mastered,
            coins: totals.mastered * coinsPerMastery,
          })}
        </p>
      )}
      <section className="card">
        <p className="satiation-label">
          {ui.home.satiation} <b>{Math.round(satiation)}%</b>
        </p>
        <SatiationBar
          species={species}
          value={satiation}
          mood={moodAt(satiation, sleepWindows[species], now)}
          label={ui.home.satiation}
        />
        <p className="detail">
          {hungerTime === null
            ? ui.home.hungryNow
            : fill(ui.home.hungryIn, { time: hoursAndMinutes(hungerTime) })}
        </p>
      </section>
      <section className="card">
        <h2 className="tag">{text.didYouKnow}</h2>
        <p>{fact}</p>
      </section>
      <button className="gold-button" autoFocus onClick={onDone}>
        {fillFor(game.creature, text.back)}
      </button>
    </main>
  );
}
