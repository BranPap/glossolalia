import type { Species } from "../engine/mood";
import type { Pack } from "../engine/words";
import creatures from "./creatures.json";
import facts from "./facts.json";
import starter from "./pack_starter.json";
import ui from "./ui.en.json";

export { ui };
export const packs: Record<string, Pack> = { starter };
export const languages = { es: { name: "Spanish", tag: "es-MX" } } as const;

export type CreatureText = (typeof creatures)["hyrax"];
export { creatures, facts };

export const speciesIds = Object.keys(creatures) as Species[];

/** Fills "{name} ate {snacks}!" from the values given. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));
}

/** "1 moonleaf", "5 moonleaves". */
export function snackCount(creature: CreatureText, count: number): string {
  return `${count} ${count === 1 ? creature.snack.one : creature.snack.many}`;
}

const pictures = import.meta.glob<string>("./emoji/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

/** The bundled picture for an emoji, so it looks the same on every device. */
export function pictureFor(emoji: string): string | undefined {
  const name = [...emoji]
    .map((character) => character.codePointAt(0)!.toString(16))
    .filter((code) => code !== "fe0f")
    .join("-");
  return pictures[`./emoji/${name}.svg`];
}
