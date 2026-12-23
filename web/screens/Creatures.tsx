import { Creature } from "../art/Creature";
import { MarkIcon, PlusIcon } from "../art/icons";
import { creatures, fill, speciesIds, ui } from "../content";
import { moodAt, sleepWindows, type Species } from "../engine/mood";
import { type Game, hasAdopted, isIntro, type Look, switchCreature } from "../engine/play";
import { satiationAt } from "../engine/satiation";
import "./Creatures.css";
import { useNow } from "./hooks";
import { Sheet } from "./parts";

interface CreaturesProps {
  game: Game;
  onChange: (game: Game) => void;
  onClose: () => void;
  onFindFriends: () => void;
}

/** Picks which creature is out. */
export function Creatures({ game, onChange, onClose, onFindFriends }: CreaturesProps) {
  const now = useNow();
  return (
    <Sheet title={ui.creatures.title} onClose={onClose}>
      {(close) => (
        <>
          <p className="detail">{ui.placeholder.swapExplained}</p>
          <div className="creature-tiles">
            {speciesIds.map((species) => {
              const isOut = species === game.creature.species;
              const creature = isOut
                ? { ...game.creature, satiation: satiationAt(game.creature, now) }
                : game.resting[species];
              if (!creature) return null;
              return (
                <Tile
                  key={species}
                  species={species}
                  name={creature.name}
                  look={creature.look}
                  satiation={creature.satiation}
                  isOut={isOut}
                  now={now}
                  onChoose={() => {
                    onChange(switchCreature(game, species, Date.now()));
                    close();
                  }}
                />
              );
            })}
            {!isIntro(game) && !speciesIds.every((species) => hasAdopted(game, species)) && (
              <button className="card creature-tile more-friends" onClick={onFindFriends}>
                <PlusIcon />
                <span>{ui.shop.moreFriends}</span>
              </button>
            )}
          </div>
        </>
      )}
    </Sheet>
  );
}

interface TileProps {
  species: Species;
  name: string;
  look: Look;
  satiation: number;
  isOut: boolean;
  now: number;
  onChoose: () => void;
}

function Tile({ species, name, look, satiation, isOut, now, onChoose }: TileProps) {
  const mood = moodAt(satiation, sleepWindows[species], now);
  return (
    <button className="card creature-tile" aria-pressed={isOut} onClick={onChoose}>
      <Creature species={species} face={mood} look={look} label={mood} />
      <b>{name}</b>
      <span>{creatures[species].displayName}</span>
      <span>{fill(ui.home.satiationPercent, { percent: Math.round(satiation) })}</span>
      {isOut && (
        <>
          <MarkIcon correct />
          <span className="visually-hidden">{ui.creatures.withYou}</span>
        </>
      )}
    </button>
  );
}
