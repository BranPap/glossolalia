import { type ReactNode, type Ref, useRef } from "react";
import { Hop, type Face } from "../art/Hop";
import { Kopje, timeOfDay } from "../art/Kopje";
import { useSize } from "./hooks";
import "./Scene.css";
import { layoutScene } from "./sceneLayout";

interface SceneProps {
  at: number;
  face: Face;
  label: string;
  bites?: number;
  /** Space to keep clear under and above the creature. */
  bottomInset?: number;
  topLimit?: number;
  creatureRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

/** Hop at home, filling whatever box the page gives it. */
export function Scene({
  at,
  face,
  label,
  bites,
  bottomInset = 0,
  topLimit = 0,
  creatureRef,
  children,
}: SceneProps) {
  const frame = useRef<HTMLDivElement>(null);
  const size = useSize(frame);
  const layout = size && layoutScene(size, bottomInset, topLimit);
  return (
    <div className="scene" ref={frame}>
      {layout && (
        <>
          <svg aria-hidden="true">
            <g transform={`translate(${layout.x} ${layout.y}) scale(${layout.scale})`}>
              <Kopje
                time={timeOfDay(at)}
                visibleRight={(size.width - layout.x) / layout.scale}
              />
            </g>
          </svg>
          <div className="scene-creature" ref={creatureRef} style={layout.creature}>
            <Hop face={face} label={label} halo bites={bites} />
          </div>
        </>
      )}
      {children}
    </div>
  );
}
