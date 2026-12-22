import { type ReactNode, type Ref, useRef } from "react";
import { Creature, type Face } from "../art/Creature";
import { Habitat, habitats, timeOfDay } from "../art/Habitat";
import type { Species } from "../engine/mood";
import type { Look } from "../engine/play";
import { useSize } from "./hooks";
import "./Scene.css";
import { layoutScene } from "./sceneLayout";

interface SceneProps {
  species: Species;
  at: number;
  face: Face;
  look?: Look;
  label?: string;
  bites?: number;
  /** Space to keep clear under and above the creature. */
  bottomInset?: number;
  topLimit?: number;
  creatureRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

/** A creature at home, filling whatever box the page gives it. */
export function Scene({
  species,
  at,
  face,
  look,
  label,
  bites,
  bottomInset = 0,
  topLimit = 0,
  creatureRef,
  children,
}: SceneProps) {
  const frame = useRef<HTMLDivElement>(null);
  const size = useSize(frame);
  const layout = size && layoutScene(size, habitats[species].groundY, bottomInset, topLimit);
  return (
    <div className="scene" ref={frame}>
      {layout && (
        <>
          <svg aria-hidden="true">
            <g transform={`translate(${layout.x} ${layout.y}) scale(${layout.scale})`}>
              <Habitat
                species={species}
                time={timeOfDay(at)}
                visibleRight={(size.width - layout.x) / layout.scale}
              />
            </g>
          </svg>
          <div className="scene-creature" ref={creatureRef} style={layout.creature}>
            <Creature species={species} face={face} look={look} label={label} halo bites={bites} />
          </div>
        </>
      )}
      {children}
    </div>
  );
}
