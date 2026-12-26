import { type ComponentType, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { type Coat, coatFrom } from "../art/colour";
import { backdrops, FullMoon, street } from "../art/scenes/Backdrops";
import { cast } from "../art/scenes/Cast";
import { paints } from "../art/scenes/paint";
import { canDraw, SceneArt } from "../art/scenes/SceneArt";
import { templates } from "../art/scenes/templates";
import { lexicon, packs, sentences } from "../content";
import {
  answerStop,
  bagOf,
  type Expedition,
  goHome,
  outcomeOf,
  payForExpedition,
  pickStops,
  regionsDone,
  type SceneSentence,
  sentencesWithinReach,
  startExpedition,
} from "../engine/expedition";
import { type Game, coinCount, newGame } from "../engine/play";
import { seededRandom } from "../engine/random";
import { readSave, toSave } from "../save/file";
import { goOnward, hasRegions, learnedSentenceCount, lexiconFor, setOut } from "../screens/expeditions";
import { introWordIds, noon, seeds, state } from "./support";

const fiveStops = sentences.slice(0, 5);
const start = (seed: number) => startExpedition(fiveStops, sentences, lexicon, seededRandom(seed));

/** Answers each stop in turn, right or wrong, until the expedition ends. */
function play(expedition: Expedition, answers: readonly boolean[]): Expedition {
  return answers.reduce((current, isRight) => {
    const { answer, options } = current.stops[current.index]!;
    return answerStop(current, isRight ? answer : options.find((option) => option !== answer)!);
  }, expedition);
}

test("every sentence is complete and can be drawn", () => {
  expect(new Set(sentences.map(({ id }) => id)).size).toBe(sentences.length);
  expect(new Set(sentences.map(({ sentence }) => sentence.toLowerCase())).size).toBe(sentences.length);
  const taught = idsIn(...Object.keys(packs));
  for (const scene of sentences) {
    const { id, sentence, words, picture } = scene;
    const forms = sentence.toLowerCase().match(/\p{L}+/gu)!;
    for (const [form, word] of Object.entries(words)) {
      expect(forms, id).toContain(form);
      expect(lexicon, id).toHaveProperty(word);
    }
    for (const wordId of wordIdsOf(scene)) expect(taught, id).toContain(wordId);
    expect(canDraw(picture), `${id} can be drawn`).toBe(true);

    // The picture shows what the sentence says, colours included.
    const parts = [...picture.who, picture.what, ...(picture.where ? [picture.where] : [])];
    const drawn = [picture.verb, ...parts.flatMap(({ id, colour }) => (colour ? [id, colour] : [id]))];
    // A word can come twice: "el fénix rosa observa la luna rosa".
    const said = forms.flatMap((form) => words[form] ?? []);
    expect(drawn.sort(), id).toEqual(said.sort());
    for (const { colour } of parts) if (colour) expect(paints).toHaveProperty(colour);
  }
});

test("every character, colour, thing and backdrop fits every verb's template", () => {
  const colours = [undefined, ...Object.keys(paints)];
  const characters = Object.keys(cast);
  const places = Object.keys(backdrops);
  for (const [verb, { things, maxCharacters }] of Object.entries(templates)) {
    const names = Object.keys(things);
    for (const colour of colours) {
      // The parts of a scene don't depend on each other, so they take turns.
      for (let turn = 0; turn < Math.max(names.length, characters.length); turn++) {
        const thing = names[turn % names.length]!;
        const others = characters.filter((id) => id !== thing);
        const who = [others[turn % others.length]!, others[(turn + 1) % others.length]!];
        const picture = {
          who: who.slice(0, maxCharacters).map((id) => ({ id, colour })),
          verb,
          what: { id: thing, colour },
          ...(!places.includes(thing) && { where: { id: places[turn % places.length]!, colour } }),
        };
        expect(canDraw(picture)).toBe(true);
        const drawing = renderToStaticMarkup(createElement(SceneArt, { picture }));
        expect(drawing).not.toMatch(/NaN|undefined/);
      }
    }
  }
});

test("what's observed is seen from the street, and the moon is in the sky unless it's visited", () => {
  const draw = (verb: string, what: string, where?: string) =>
    renderToStaticMarkup(
      createElement(SceneArt, {
        picture: { who: [{ id: "momia" }], verb, what: { id: what }, ...(where && { where: { id: where } }) },
      }),
    );
  const drawingOf = (Art: ComponentType<{ coat: Coat }>, natural: string) =>
    renderToStaticMarkup(createElement(Art, { coat: coatFrom(natural) }));
  const streetArt = drawingOf(street.Art, street.natural);
  const moonGround = drawingOf(backdrops.luna!.Art, backdrops.luna!.natural);
  const moonInSky = drawingOf(FullMoon, backdrops.luna!.natural);

  for (const verb of ["observar", "ver"]) {
    expect(draw(verb, "piano")).toContain(streetArt);
    expect(draw(verb, "luna")).toContain(streetArt);
    expect(draw(verb, "luna")).toContain(moonInSky);
    // A named place still wins.
    expect(draw(verb, "piano", "museo")).not.toContain(streetArt);
    expect(draw(verb, "luna", "museo")).toContain(moonInSky);
    expect(draw(verb, "museo")).not.toContain(streetArt);
  }
  expect(draw("visitar", "luna")).toContain(moonGround);
  expect(draw("adorar", "piano")).not.toContain(streetArt);
  expect(draw("adorar", "luna")).toContain(streetArt);
  expect(draw("adorar", "luna")).toContain(moonInSky);

  // The beach has its own sun, which would be one too many next to the moon.
  const beach = drawingOf(backdrops.playa!.Art, backdrops.playa!.natural);
  expect(draw("observar", "piano", "playa")).toContain(beach);
  expect(draw("observar", "luna", "playa")).not.toContain(beach);
});

const wordIdsOf = ({ words }: SceneSentence) =>
  Object.values(words).map((word) => lexicon[word]!.wordId!);
const idsIn = (...ids: string[]) => new Set(ids.flatMap((id) => packs[id]!.words.map((w) => w.id)));
const without = (...left: string[]) =>
  new Set([...idsIn("basics", "colors")].filter((id) => !left.includes(id)));

test("stops hold at most one new word, always from a pack the player owns", () => {
  const met = without("phoenix", "cat", "moon", "green");
  const owned = without("phoenix");
  const reach = sentencesWithinReach(sentences, lexicon, { met, owned });
  expect(reach.length).toBeGreaterThan(0);
  for (const scene of reach) {
    const isNew = wordIdsOf(scene).filter((id) => !met.has(id));
    expect(isNew.length).toBeLessThanOrEqual(1);
    for (const id of isNew) expect(owned).toContain(id);
  }
  // Someone who doesn't own a creature never sees it.
  expect(reach.flatMap(wordIdsOf)).not.toContain("phoenix");
});

test("picked stops are five different, varied scenes, with any new word last", () => {
  const met = without("phoenix", "cat");
  const owned = idsIn(...Object.keys(packs));
  for (const seed of seeds(20)) {
    const stops = pickStops(sentences, lexicon, { met, owned }, seededRandom(seed))!;
    expect(new Set(stops.map(({ id }) => id)).size).toBe(5);
    expect(new Set(stops.map(({ picture }) => picture.who[0]!.id)).size).toBeGreaterThanOrEqual(3);
    const news = stops.map((stop) => wordIdsOf(stop).filter((id) => !met.has(id)).length);
    expect(news).toEqual([...news].sort());
  }
});

test("too few sentences within reach pick nothing", () => {
  const nobody = { met: new Set<string>(), owned: idsIn("basics", "colors") };
  expect(pickStops(sentences, lexicon, nobody, seededRandom(1))).toBeNull();
});

test("the intro's ten words fill an expedition by themselves, and all get used", () => {
  const met = new Set(introWordIds);
  const vocabulary = { met, owned: new Set<string>() };
  const reach = sentencesWithinReach(sentences, lexicon, vocabulary);
  expect(new Set(reach.flatMap(wordIdsOf))).toEqual(met);
  for (const seed of seeds(20)) {
    const stops = pickStops(sentences, lexicon, vocabulary, seededRandom(seed))!;
    for (const stop of stops) for (const id of wordIdsOf(stop)) expect(met).toContain(id);
    expect(new Set(stops.map(({ picture }) => picture.who[0]!.id)).size).toBe(2);
    expect(new Set(stops.map(({ picture }) => picture.verb)).size).toBe(2);
  }
});

test("answers never name a creature from a pack the player doesn't own", () => {
  const game = newGame("hyrax", "Hop", noon);
  const offered = (current: Game) => Object.values(lexiconFor(current)).map(({ wordId }) => wordId);
  expect(offered(game)).not.toContain("spider");
  expect(offered(game)).toContain("cat");
  expect(offered({ ...game, ownedPacks: ["basics", "animals_1"] })).toContain("spider");
});

test("someone who learned tocar and escuchar in Cognates keeps them, and isn't sent to their sentences without the pack they moved to", () => {
  const moved = ["to_play", "to_listen"];
  expect([...idsIn("basics", "colors")]).not.toEqual(expect.arrayContaining(moved));
  const met = [...idsIn("basics", "colors"), ...moved];
  const progress = { es: Object.fromEntries(met.map((id) => [id, state({ level: 3 })])) };
  const game: Game = { ...newGame("hyrax", "Hop", noon), tutorial: null, progress };
  expect(readSave(toSave(game))).toEqual({ ok: true, game });
  for (const _ of seeds(20)) {
    const stops = setOut(game).stops;
    expect(stops).toHaveLength(7);
    for (const { scene } of stops) for (const id of moved) expect(wordIdsOf(scene)).not.toContain(id);
  }
});

test("a stop asks for one word or the whole sentence, with four different options", () => {
  const stops = seeds(40).flatMap((seed) => start(seed).stops);
  for (const { scene, asked, answer, options, offered } of stops) {
    expect(new Set(options).size).toBe(4);
    expect(options).toContain(answer);
    if (!asked) {
      expect(answer).toBe(scene.english);
      expect(offered.map(({ english }) => english)).toEqual(options);
      continue;
    }
    expect(scene.words[asked.form]).toBe(asked.id);
    const kinds = options.map(
      (option) => Object.values(lexicon).find(({ english }) => english === option)!.kind,
    );
    expect(new Set(kinds).size).toBe(1);
  }
  const wordStops = stops.filter(({ asked }) => asked).length / stops.length;
  expect(wordStops).toBeGreaterThan(0.35);
  expect(wordStops).toBeLessThan(0.65);
});

const whoIn = ({ picture }: SceneSentence) => picture.who.map(({ id }) => id).join();

test("wrong translations share the frame, and one or two share the subject", () => {
  for (const scene of sentences) {
    for (const seed of seeds(10)) {
      const { offered } = startExpedition([scene], sentences, lexicon, seededRandom(seed)).stops[0]!;
      const wrong = offered.filter(({ id }) => id !== scene.id);
      if (!wrong.length) continue; // it asked about a word
      expect(wrong).toHaveLength(3);
      for (const { frame } of wrong) expect(frame).toBe(scene.frame);
      const alike = wrong.filter((each) => whoIn(each) === whoIn(scene)).length;
      // All three do while the frame's sentences have one subject.
      const hasOthers = sentences.some((each) => each.frame === scene.frame && whoIn(each) !== whoIn(scene));
      expect(hasOthers ? [1, 2] : [3], scene.id).toContain(alike);
    }
  }
});

test("another wording of the same sentence is never offered as wrong", () => {
  const scene = sentences[0]!;
  const twin = { ...scene, id: "twin", english: "The piano is adored by the zombie" };
  const others = [scene, twin, ...sentences.slice(1, 4)];
  const asked = seeds(20).map((seed) => startExpedition([scene], others, lexicon, seededRandom(seed)));
  const offered = asked.flatMap(({ stops }) => stops[0]!.options);
  expect(offered).toContain(scene.english);
  expect(offered).not.toContain(twin.english);
});

test("with too few sentences in its frame, a stop asks about a word", () => {
  for (const seed of seeds(20)) {
    const [stop] = startExpedition([sentences[0]!], sentences.slice(0, 3), lexicon, seededRandom(seed)).stops;
    expect(stop!.asked).not.toBeNull();
  }
});

test("a miss is a strike and moves on, and two strikes can still win", () => {
  const partway = play(start(1), [false, true, false, true]);
  expect(partway).toMatchObject({ index: 4, strikes: 2 });
  expect(outcomeOf(partway)).toBeNull();
  expect(outcomeOf(play(partway, [true]))).toBe("won");
});

test("the third strike loses, even at the last stop", () => {
  expect(outcomeOf(play(start(1), [false, false, false]))).toBe("lost");
  expect(outcomeOf(play(start(1), [false, true, false, true, false]))).toBe("lost");
});

test("winning pays 5 coins every time, and the save still loads", () => {
  const game = payForExpedition(payForExpedition(newGame("hyrax", "Hop", noon), noon), noon);
  expect(coinCount(game)).toBe(10);
  expect(readSave(JSON.parse(JSON.stringify(toSave(game))))).toEqual({ ok: true, game });
});

/** Past the tutorial, with this many words of the two free packs met, the intro's first. */
function knowing(count: number): Game {
  const ids = [...new Set([...introWordIds, ...idsIn("basics", "colors")])].slice(0, count);
  return {
    ...newGame("hyrax", "Hop", noon),
    tutorial: null,
    progress: { es: Object.fromEntries(ids.map((id) => [id, state({ level: 1 })])) },
  };
}
const right = (count: number) => Array<boolean>(count).fill(true);
const long = knowing(25);

test("regions open once every word of 50 sentences is learned, and never in the intro", () => {
  // Right after the first expedition, more than 50 are in reach but few are fully learned.
  expect(learnedSentenceCount(knowing(10))).toBeLessThan(50);
  expect(hasRegions(knowing(10))).toBe(false);
  expect(setOut(knowing(10))).toMatchObject({ hasRegions: false, stops: { length: 5 } });
  expect(learnedSentenceCount(long)).toBeGreaterThanOrEqual(50);
  expect(setOut(long)).toMatchObject({ hasRegions: true, stops: { length: 7 } });
  expect(hasRegions({ ...long, tutorial: { seen: [] } })).toBe(false);
});

test("each region adds more to the bag, and strikes carry over", () => {
  let run = play(setOut(long), [false, ...right(5)]);
  expect([outcomeOf(run), bagOf(run)]).toEqual([null, 0]);
  for (const bag of [5, 15, 30, 50]) {
    run = play(run, right(run.stops.length - run.index));
    expect([outcomeOf(run), bagOf(run), run.strikes]).toEqual(["regionEnd", bag, 1]);
    run = goOnward(long, run);
    expect([outcomeOf(run), bagOf(run)]).toEqual([null, bag]);
  }
  expect(outcomeOf(play(run, [false, false]))).toBe("lost");
});

test("the player can go home at the end of a region, but not on the third strike", () => {
  const end = play(setOut(long), right(7));
  expect(outcomeOf(goHome(end))).toBe("won");
  const second = play(goOnward(long, end), [...right(4), false, false, false]);
  expect(outcomeOf(second)).toBe("lost");
  // Only the first region's coins were in the bag to lose.
  expect([regionsDone(second), bagOf(second)]).toEqual([1, 5]);
});

test("sentences don't repeat until they run out, and then not in the next region", () => {
  let run = setOut(long);
  const idsOf = (from: number, to?: number) => run.stops.slice(from, to).map(({ scene }) => scene.id);
  for (let region = 2; region <= 30; region++) {
    run = goOnward(long, run);
    if (region <= 7) expect(new Set(idsOf(0)).size).toBe(region * 7);
    expect(new Set(idsOf(-14)).size).toBe(14);
  }
});

test("expeditions pay at most 50 coins a day, short ones included", () => {
  const day = 24 * 60 * 60 * 1000;
  let game = payForExpedition(payForExpedition(long, noon), noon, 30);
  expect(coinCount(game)).toBe(35);
  game = payForExpedition(game, noon, 30);
  expect(coinCount(game)).toBe(50);
  expect(payForExpedition(game, noon)).toBe(game);
  expect(coinCount(payForExpedition(game, noon + day, 80))).toBe(100);
  // Other coins don't count toward it.
  const fed: Game = { ...long, coins: [{ amount: 500, reason: "motherlode", date: noon }] };
  expect(coinCount(payForExpedition(fed, noon, 50))).toBe(550);
});
