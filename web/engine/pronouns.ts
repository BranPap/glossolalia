/** What to call a creature. Saves keep these names; the words are in content/pronouns.json. */
export const pronounSets = ["she", "he", "they", "it"] as const;
export type Pronouns = (typeof pronounSets)[number];
