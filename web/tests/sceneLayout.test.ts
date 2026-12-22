import { describe, expect, test } from "vitest";
import { habitats, scene } from "../art/Habitat";
import { layoutScene } from "../screens/sceneLayout";

describe.each(Object.entries(habitats))("%s", (_, { groundY }) => {
  test.each([
    ["phone", 358, 447, 120, 52],
    ["desktop", 700, 640, 110, 52],
    ["short and wide", 700, 336, 110, 52],
    ["beside a question", 600, 660, 0, 0],
  ])("the scene fills a %s frame and the creature stands on the ground", (_, width, height, inset, top) => {
    const { scale, x, y, creature } = layoutScene({ width, height }, groundY, inset, top);
    expect(x).toBeLessThanOrEqual(0);
    expect(x + scene.width * scale).toBeGreaterThanOrEqual(width);
    expect(y).toBeLessThanOrEqual(0.001);

    const feet = creature.top + creature.width * 0.8;
    expect(feet).toBeCloseTo(y + groundY * scale);
    expect(feet).toBeLessThanOrEqual(height - inset + 0.001);
    expect(creature.top).toBeGreaterThanOrEqual(top - 0.001);
  });
});
