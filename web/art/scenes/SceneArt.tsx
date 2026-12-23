import type { ReactNode } from "react";
import type { ScenePicture } from "../../engine/expedition";
import { backdrops, stage } from "./Backdrops";
import { paint } from "./paint";
import "./SceneArt.css";
import { fitsTemplate, templates } from "./templates";

/** Whether every part of a picture has a drawing. */
export const canDraw = (picture: ScenePicture) =>
  fitsTemplate(picture) && (!picture.where || picture.where.id in backdrops);

/**
 * A scene put together from its sentence's parts: the place is the backdrop, and the verb's
 * template puts the characters and the thing in front of it. The bottom left is left free
 * for the creature that watches.
 */
export function SceneArt({ picture, children }: { picture: ScenePicture; children?: ReactNode }) {
  const { who, verb, what, where } = picture;
  const place = where ? backdrops[where.id]! : stage;
  const { Staging } = templates[verb]!;
  return (
    <svg className="scene-art" viewBox="0 0 360 240" aria-hidden="true">
      <place.Art coat={paint(where?.colour, place.natural)} />
      <g transform="translate(0 205)">
        <Staging who={who} what={what} />
      </g>
      {place.Front && <place.Front coat={paint(where?.colour, place.natural)} />}
      {children}
    </svg>
  );
}
