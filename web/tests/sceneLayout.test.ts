import { expect, test } from "vitest";
import { scene } from "../art/Kopje";
import { layoutScene } from "../screens/sceneLayout";

test.each([
  ["phone", 358, 447, 120, 52],
  ["desktop", 700, 640, 110, 52],
  ["short and wide", 700, 336, 110, 52],
  ["beside a question", 600, 660, 0, 0],
])("the scene fills a %s frame and Hop stands on the rock", (_, width, height, inset, top) => {
  const { scale, x, y, creature } = layoutScene({ width, height }, inset, top);
  expect(x).toBeLessThanOrEqual(0);
  expect(x + scene.width * scale).toBeGreaterThanOrEqual(width);
  expect(y).toBeLessThanOrEqual(0.001);

  const feet = creature.top + creature.width * 0.8;
  expect(feet).toBeCloseTo(y + scene.groundY * scale);
  expect(feet).toBeLessThanOrEqual(height - inset + 0.001);
  expect(creature.top).toBeGreaterThanOrEqual(top - 0.001);
});
