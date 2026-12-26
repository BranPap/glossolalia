import { miniPackIds, rejectedPackId, rejectedPackPrice } from "../engine/constants";
import type { Lexicon, SceneSentence } from "../engine/expedition";
import type { ForagePrompt } from "../engine/forage";
import type { Species } from "../engine/mood";
import type { Pronouns } from "../engine/pronouns";
import type { Pack, PackEntry } from "../engine/words";
import borrowedWords from "./borrowed_words.json";
import creatures from "./creatures.json";
import facts from "./facts.json";
import forage from "./forage.es.json";
import animals1 from "./pack_animals_1.json";
import aquatic1 from "./pack_aquatic_1.json";
import basics from "./pack_basics.json";
import colors from "./pack_colors.json";
import colors2 from "./pack_colors_2.json";
import daily1 from "./pack_daily_1.json";
import instruments1 from "./pack_instruments_1.json";
import oz from "./pack_oz.json";
import hyraxStarter from "./pack_sampler_hyrax.json";
import octopusStarter from "./pack_sampler_octopus.json";
import greetings from "./pack_starter.json";
import pronouns from "./pronouns.json";
import sceneWords from "./scene_words.es.json";
import writtenSentences from "./sentences.es.json";
import snacks from "./snacks.json";
import linguistsTips from "./tips.en.json";
import ui from "./ui.en.json";

export { ui };

export const lexicon: Lexicon = sceneWords;
/** Every sentence a speaker has written. Expeditions never use any other. */
export const sentences: readonly SceneSentence[] = writtenSentences as unknown as SceneSentence[];

/** Every prompt that foraging can show. They all open the same way, so that's written once. */
export const foragePrompts: readonly ForagePrompt[] = forage.prompts.map(({ phrase, english, words, ...prompt }) => ({
  ...prompt,
  words: words as unknown as Record<string, string>,
  sentence: `${forage.opening} ${phrase}`,
  english: `${forage.openingEnglish} ${english}`,
}));

type PackFile = Omit<Pack, "rarity" | "sampler"> & {
  rarity: string;
  sampler?: string;
  /** Ids of words from other packs, added after the pack's own. */
  borrows?: string[];
};

const packFiles: PackFile[] = [
  basics,
  colors,
  hyraxStarter,
  octopusStarter,
  greetings,
  oz,
  animals1,
  instruments1,
  colors2,
  aquatic1,
  daily1,
];
/** Each word has one home: a pack here, or the list of words that packs only borrow. */
const allEntries = [...packFiles.flatMap(({ words }) => words), ...borrowedWords] as PackEntry[];

function withBorrowedWords({ borrows = [], ...pack }: PackFile): Pack {
  const borrowed = borrows.map((id) => allEntries.find((word) => word.id === id)!);
  return { ...pack, words: [...pack.words, ...borrowed] } as Pack;
}

const filePacks = packFiles.map(withBorrowedWords);

/** Rejected Vocab, for whoever chose this mini-pack: every word of the ones they didn't. */
const rejectedPacks = miniPackIds.map((chosen): Pack => {
  const others = filePacks.filter(({ id }) => miniPackIds.includes(id) && id !== chosen);
  const { title, emoji, summary } = ui.placeholder.rejectedPack;
  return {
    id: rejectedPackId(chosen),
    title,
    emoji,
    summary,
    rarity: "common",
    price: rejectedPackPrice,
    words: others.flatMap(({ words }) => words),
  };
});

/** Every pack a player can own. Older saves have some that the shop doesn't sell. */
export const packs: Record<string, Pack> = Object.fromEntries(
  [...filePacks, ...rejectedPacks].map((pack) => [pack.id, pack]),
);

/** Linguist's Tips, by the id of the word they're about. */
export const tips: Readonly<Record<string, string>> = linguistsTips;

export const languages = { es: { name: "Spanish", tag: "es-MX" } } as const;

export { creatures, facts, pronouns };

export const speciesIds = Object.keys(creatures) as Species[];

export type SnackId = keyof typeof snacks;

/** Which snack a creature eats: `snack` in creatures.json, an id from snacks.json. */
export const snackIdOf = (species: Species) => creatures[species].snack as SnackId;

/** What to call a creature's snack. `food` is the snack in general: "Eats moonleaves". */
export const snackOf = (species: Species) => snacks[snackIdOf(species)];

/** Fills "{name} ate {snacks}!" from the values given. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));
}

/**
 * Fills a line about a creature: {name}, and its pronouns, written as for "they": {they},
 * {them}, {their}, {theirs}, {themself}, or {They} to start a sentence. Verbs that go with
 * {they} give both forms, singular first: "{they} {is|are} asleep", "{they}{'s|'re} back".
 */
export function fillFor(
  creature: { name: string; pronouns: Pronouns },
  template: string,
  values: Record<string, string | number> = {},
): string {
  const { label: _, ...words } = pronouns[creature.pronouns];
  const capitalized = Object.entries(words).map(([key, word]) => [capitalize(key), capitalize(word)]);
  const withVerbs = template.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, one: string, many: string) =>
    creature.pronouns === "they" ? many : one,
  );
  return fill(withVerbs, {
    ...words,
    ...Object.fromEntries(capitalized),
    name: creature.name,
    ...values,
  });
}

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/** "1 moonleaf", "5 moonleaves". */
export function snackCount(species: Species, count: number): string {
  const { one, many } = snackOf(species);
  return `${count} ${count === 1 ? one : many}`;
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
