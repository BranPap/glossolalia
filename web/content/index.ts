import type { Lexicon, SceneSentence } from "../engine/expedition";
import type { Species } from "../engine/mood";
import type { Pack, PackEntry } from "../engine/words";
import borrowedWords from "./borrowed_words.json";
import creatures from "./creatures.json";
import facts from "./facts.json";
import oz from "./pack_oz.json";
import hyraxStarter from "./pack_sampler_hyrax.json";
import octopusStarter from "./pack_sampler_octopus.json";
import starter from "./pack_starter.json";
import animals from "./pack_world_animals.json";
import colors from "./pack_world_colors.json";
import music from "./pack_world_music.json";
import mythical from "./pack_world_mythical.json";
import places from "./pack_world_places.json";
import sceneWords from "./scene_words.es.json";
import approvedSentences from "./sentences.es.json";
import ui from "./ui.en.json";

export { ui };

export const lexicon: Lexicon = sceneWords;
/** Every sentence a speaker has approved. Expeditions never use any other. */
export const sentences: readonly SceneSentence[] = approvedSentences as unknown as SceneSentence[];
/** The stops for players who don't know the words for five sentences yet. */
export const demoExpedition: readonly SceneSentence[] = [
  "es-002",
  "es-013",
  "es-021",
  "es-023",
  "es-024",
].map((id) => sentences.find((sentence) => sentence.id === id)!);

type PackFile = Omit<Pack, "rarity" | "sampler"> & {
  rarity: string;
  sampler?: string;
  /** Ids of words from other packs, added after the pack's own. */
  borrows?: string[];
};

const packFiles: PackFile[] = [
  starter,
  hyraxStarter,
  octopusStarter,
  music,
  animals,
  mythical,
  colors,
  places,
  oz,
];
/** Each word has one home: a pack here, or the list of words from packs the web app doesn't have. */
const allEntries = [...packFiles.flatMap(({ words }) => words), ...borrowedWords] as PackEntry[];

function withBorrowedWords({ borrows = [], ...pack }: PackFile): Pack {
  const borrowed = borrows.map((id) => allEntries.find((word) => word.id === id)!);
  return { ...pack, words: [...pack.words, ...borrowed] } as Pack;
}

/** Every pack, in the order the shop shows them. */
export const packs: Record<string, Pack> = Object.fromEntries(
  packFiles.map((pack) => [pack.id, withBorrowedWords(pack)]),
);

/** The starter pack that comes with a creature. */
export const starterPackFor = (species: Species): Pack =>
  Object.values(packs).find((pack) => pack.sampler === species)!;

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
