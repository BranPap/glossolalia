import type { ReactNode } from "react";
import type { ScenePart } from "../../engine/expedition";
import { backdrops } from "./Backdrops";
import { objects } from "./Objects";
import { paint } from "./paint";
import { instruments } from "./Sound";

const things = { ...objects, ...instruments };

export const canForageFor = ({ id }: ScenePart) => id in things;

/** Where foraging happens. A placeholder, like the rest of the scenes. */
export function ForageGround({ children }: { children: ReactNode }) {
  const { Art, natural } = backdrops.playa!;
  return (
    <svg className="scene-art" viewBox="0 0 360 240" aria-hidden="true">
      <Art coat={paint(undefined, natural)} />
      {children}
    </svg>
  );
}

export function ForageItem({ part }: { part: ScenePart }) {
  const { Art, natural } = things[part.id]!;
  return (
    <svg viewBox="-60 -118 120 130" aria-hidden="true">
      <ellipse rx="46" ry="6" fill="var(--ink-black)" opacity="0.28" />
      <Art coat={paint(part.colour, natural)} />
    </svg>
  );
}
