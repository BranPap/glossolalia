import type { ReactNode } from "react";
import type { ScenePicture } from "../../engine/expedition";
import { backdrops, stage, street } from "./Backdrops";
import { paint } from "./paint";
import "./SceneArt.css";
import { fitsTemplate, sky, templates } from "./templates";

/**
 * Where a picture is set: the place it names, which can be what the verb acts on. Someone who
 * visits the moon is on it, but someone who observes it isn't.
 */
const settingOf = ({ verb, what, where }: ScenePicture) =>
  what.id in backdrops && !(templates[verb]?.isFromAfar && what.id in sky) ? what : where;

/** Whether every part of a picture has a drawing. There's room for one place. */
export const canDraw = (picture: ScenePicture) =>
  fitsTemplate(picture) &&
  (!picture.where || (picture.where.id in backdrops && settingOf(picture) === picture.where));

/**
 * A scene put together from its sentence's parts: the place it's set in is the backdrop, and the verb's
 * template puts the characters and the thing in front of it. The bottom left is left free
 * for the creature that watches.
 */
export function SceneArt({ picture, children }: { picture: ScenePicture; children?: ReactNode }) {
  const { who, verb, what } = picture;
  const setting = settingOf(picture);
  const { Staging, isFromAfar } = templates[verb]!;
  const place = setting ? backdrops[setting.id]! : isFromAfar ? street : stage;
  return (
    <svg className="scene-art" viewBox="0 0 360 240" aria-hidden="true">
      <place.Art coat={paint(setting?.colour, place.natural)} />
      <g transform="translate(0 205)">
        <Staging who={who} what={what} />
      </g>
      {place.Front && <place.Front coat={paint(setting?.colour, place.natural)} />}
      {children}
    </svg>
  );
}
