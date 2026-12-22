import { Creature } from "../art/Creature";
import { MarkIcon } from "../art/icons";
import { creatures, fill, speciesIds, ui } from "../content";
import { friendStartingSatiation } from "../engine/constants";
import { moodAt, sleepWindows, type Species } from "../engine/mood";
import { type Game, switchCreature } from "../engine/play";
import { satiationAt } from "../engine/satiation";
import "./Creatures.css";
import { useNow } from "./hooks";
import { Sheet } from "./parts";

interface CreaturesProps {
  game: Game;
  onChange: (game: Game) => void;
  onClose: () => void;
}

/** Picks which creature is out. */
export function Creatures({ game, onChange, onClose }: CreaturesProps) {
  const now = useNow();
  return (
    <Sheet title={ui.creatures.title} onClose={onClose}>
      {(close) => (
        <>
          <p className="detail">{ui.placeholder.swapExplained}</p>
          <div className="creature-tiles">
            {speciesIds.map((species) => {
              const { defaultName } = creatures[species];
              const isOut = species === game.creature.species;
              const { name, satiation } = isOut
                ? { name: game.creature.name, satiation: satiationAt(game.creature, now) }
                : (game.resting[species] ?? {
                    name: defaultName,
                    satiation: friendStartingSatiation,
                  });
              return (
                <Tile
                  key={species}
                  species={species}
                  name={name}
                  satiation={satiation}
                  isOut={isOut}
                  now={now}
                  onChoose={() => {
                    onChange(switchCreature(game, species, defaultName, Date.now()));
                    close();
                  }}
                />
              );
            })}
          </div>
        </>
      )}
    </Sheet>
  );
}

interface TileProps {
  species: Species;
  name: string;
  satiation: number;
  isOut: boolean;
  now: number;
  onChoose: () => void;
}

function Tile({ species, name, satiation, isOut, now, onChoose }: TileProps) {
  const mood = moodAt(satiation, sleepWindows[species], now);
  return (
    <button className="card creature-tile" aria-pressed={isOut} onClick={onChoose}>
      <Creature species={species} face={mood} label={mood} />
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
