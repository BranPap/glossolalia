import { scene } from "../art/Kopje";
import type { Size } from "./hooks";

/** Hop's drawing is 200 × 172, with the feet at 160. */
const heightPerWidth = 172 / 200;
const feetFraction = 160 / 172;
const creatureWidth = 150;

export interface SceneLayout {
  /** The scene drawing's scale and position in the frame. */
  scale: number;
  x: number;
  y: number;
  creature: { left: number; top: number; width: number };
}

/**
 * Fits the scene to any frame, as CreatureScene does on iOS: the sky reaches the
 * top, and the ground line stays `bottomInset` above the bottom edge so a card
 * can sit under the creature. `topLimit` keeps the creature's head below that.
 */
export function layoutScene(frame: Size, bottomInset: number, topLimit: number): SceneLayout {
  const ground = frame.height - Math.min(bottomInset, frame.height * 0.45);
  const scale =
    bottomInset > 0
      ? Math.max(frame.width / scene.width, ground / scene.groundY)
      : Math.max(frame.width / scene.width, frame.height / scene.height);
  const y =
    bottomInset > 0
      ? ground - scene.groundY * scale
      : (frame.height - scene.height * scale) / 2;
  const feet = y + scene.groundY * scale;
  const width = Math.min(
    creatureWidth * scale,
    frame.width * 0.62,
    Math.max(48, (feet - topLimit) / (feetFraction * heightPerWidth)),
  );
  return {
    scale,
    x: (frame.width - scene.width * scale) / 2,
    y,
    creature: {
      left: (frame.width - width) / 2,
      top: feet - feetFraction * heightPerWidth * width,
      width,
    },
  };
}
