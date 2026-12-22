import { MarkIcon } from "../art/icons";
import { fill, languages, packs, ui } from "../content";
import { type Game, progressOf } from "../engine/play";
import { summarize } from "../engine/repetition";
import { switchPack } from "../engine/shop";
import { canSwitchPacks } from "../engine/tutorial";
import { type Pack, wordsIn } from "../engine/words";
import "./Packs.css";
import { Picture, Sheet } from "./parts";

interface PacksProps {
  game: Game;
  now: number;
  onChange: (game: Game) => void;
  onClose: () => void;
  onShop: () => void;
}

/** Picks which of the player's packs to learn from. */
export function Packs({ game, now, onChange, onClose, onShop }: PacksProps) {
  const basics = packs.starter!;
  const canSwitch = canSwitchPacks(game, basics);
  const met = summarize(wordsIn(basics, game.language), progressOf(game), now);
  return (
    <Sheet title={ui.packs.title} onClose={onClose}>
      {(close) => (
        <div className="pack-rows">
          {!canSwitch && (
            <p className="detail">
              {fill(ui.placeholder.basicsFirst, { met: met.met, total: met.total })}
            </p>
          )}
          {game.ownedPacks.map((id) => {
            const pack = packs[id]!;
            const isCurrent = id === game.packId;
            const progress = summarize(wordsIn(pack, game.language), progressOf(game), now);
            return (
              <button
                key={id}
                className="card pack-row"
                aria-pressed={isCurrent}
                disabled={!isCurrent && !canSwitch}
                onClick={() => {
                  onChange(switchPack(game, id, basics));
                  close();
                }}
              >
                <Picture emoji={pack.emoji} />
                <span>
                  <b>{pack.title}</b>
                  <span>{pack.summary}</span>
                  <small>{fill(ui.packs.met, { ...progress })}</small>
                </span>
                {isCurrent ? (
                  <>
                    <MarkIcon correct />
                    <span className="visually-hidden">{ui.packs.learningNow}</span>
                  </>
                ) : (
                  !canSwitch && <Picture emoji="🔒" />
                )}
              </button>
            );
          })}
          {game.ownedPacks.length < Object.keys(packs).length && (
            <button className="quiet-button" onClick={onShop}>
              {ui.placeholder.morePacks}
            </button>
          )}
        </div>
      )}
    </Sheet>
  );
}

/** Everything in a pack, so there are no surprises before buying it. */
export function PackWords({
  pack,
  game,
  onClose,
}: {
  pack: Pack;
  game: Game;
  onClose: () => void;
}) {
  const words = wordsIn(pack, game.language);
  const progress = progressOf(game);
  const met = words.filter(({ id }) => id in progress).length;
  return (
    <Sheet title={pack.title} onClose={onClose}>
      {() => (
        <>
          <p className="detail">{fill(ui.packs.alreadyMet, { count: words.length, met })}</p>
          <ul className="card word-list">
            {words.map(({ id, word, english, emoji }) => (
              <li key={id}>
                {emoji ? <Picture emoji={emoji} /> : <span className="picture" />}
                <b lang={languages[game.language].tag}>{word}</b>
                <span>{english}</span>
                <span className={id in progress ? "is-met" : "is-new"}>
                  {id in progress && <MarkIcon correct />}
                  <span className="visually-hidden">
                    {id in progress ? ui.packs.isMet : ui.packs.notMet}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  );
}
