import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import borrowed from "../../content/borrowed_words.json" with { type: "json" };
import oz from "../../content/pack_oz.json" with { type: "json" };
import basics from "../../content/pack_basics.json" with { type: "json" };
import colors from "../../content/pack_colors.json" with { type: "json" };
import forage from "../../content/forage.es.json" with { type: "json" };
import greetings from "../../content/pack_starter.json" with { type: "json" };
import lexicon from "../../content/scene_words.es.json" with { type: "json" };
import scenes from "../../content/sentences.es.json" with { type: "json" };
import { introWords } from "../../engine/constants";

const allWords: { english: string; emoji?: string; translations: { es: { word: string } } }[] = [
  ...greetings.words,
  ...oz.words,
  ...basics.words,
  ...colors.words,
  ...borrowed,
];

const noon = new Date("2026-11-15T12:00:00-06:00");

async function openNew(page: Page, time: Date) {
  await page.clock.install({ time });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to Glossolalia!" })).toBeVisible();
}

/** Opens a game that is past the tutorial and learning Greetings, saved by an older version. */
async function openAt(page: Page, time: Date, changes: object = {}) {
  await openNew(page, time);
  await putSave(page, savedAt(time, changes));
  await page.reload();
  await expect(page.getByRole("heading", { name: "Hop" })).toBeVisible();
}

const savedAt = (time: Date, changes: object) => ({
  app: "glossolalia",
  version: 3,
  game: {
    creature: { species: "hyrax", name: "Hop", look: {}, satiation: 45, fedAt: time.getTime() },
    resting: {},
    language: "es",
    packId: "starter",
    ownedPacks: ["starter", "sampler_hyrax"],
    ownedItems: [],
    tutorial: null,
    progress: {},
    coins: [],
    streak: { days: 0, lastDay: "" },
    snacksEaten: 0,
    roundsPlayed: 0,
    startedAt: time.getTime(),
    sounds: true,
    ...changes,
  },
});

/** Puts a save straight into the browser's storage. */
async function putSave(page: Page, save: object) {
  await page.evaluate(
    (value) =>
      new Promise<void>((resolve) => {
        const request = indexedDB.open("glossolalia");
        request.onsuccess = () => {
          const change = request.result.transaction("saves", "readwrite");
          change.objectStore("saves").put(value, "current");
          change.oncomplete = () => resolve();
        };
      }),
    save,
  );
}

interface StoredAnswer {
  time: number;
  exercise: string;
  word: string | null;
  sentence: string | null;
  correct: boolean;
  ms: number;
}

/** The learning history in the browser's storage, oldest answer first. */
const storedAnswers = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<StoredAnswer[]>((resolve) => {
        const request = indexedDB.open("glossolalia");
        request.onsuccess = () => {
          const saves = request.result.transaction("saves").objectStore("saves");
          const answers = saves.getAll(IDBKeyRange.bound(["answer"], ["answer", []]));
          answers.onsuccess = () => resolve(answers.result);
        };
      }),
  );

/** What the right option says, worked out from the question on screen. */
async function rightAnswer(page: Page): Promise<string> {
  const prompt = page.locator(".prompt");
  const shown = await prompt.innerText();
  const pictures = await prompt.locator("img").evaluateAll((images) =>
    images.map((image) => image.getAttribute("alt")),
  );
  const entry = allWords.find(
    ({ english, emoji, translations }) =>
      shown.split("\n").some((line) => line === english || line === translations.es.word) ||
      (emoji && pictures.includes(`Picture: ${emoji}`)),
  );
  if (!entry) throw new Error(`No word matches "${shown}" ${pictures}`);
  return shown.includes("What does this mean?") ? entry.english : entry.translations.es.word;
}

/** Plays to the summary, missing the first question if asked to. Gives the number of Linguist's Tips on the way. */
async function playRound(page: Page, { missFirst = false, creature = "Hop" } = {}) {
  await page.getByRole("button", { name: /^(Feed|Practise)/ }).click();
  let shouldMiss = missFirst;
  let tips = 0;
  const tip = page.getByRole("dialog", { name: "Linguist's Tip" });
  while (!(await page.getByRole("button", { name: `Back to ${creature}` }).isVisible())) {
    const gotIt = page.getByRole("button", { name: "Got it" });
    if (await gotIt.isVisible()) {
      const isLuna = await page.getByRole("heading", { name: "la luna" }).isVisible();
      await gotIt.click();
      await expect(tip).toHaveCount(isLuna ? 1 : 0);
      if (isLuna) {
        tips++;
        await expect(tip.locator("em")).toHaveText(["Luna", "moon", "lunar"]);
        await tip.getByRole("button", { name: "Got it" }).click();
        await expect(page.getByText("What does this mean?")).toBeVisible();
      }
    }
    const answer = await rightAnswer(page);
    const labels = await page.locator(".option > span:not(.visually-hidden)").allInnerTexts();
    const right = labels.indexOf(answer);
    expect(right).toBeGreaterThanOrEqual(0);
    await page.locator(".option").nth(shouldMiss ? (right + 1) % 4 : right).click();
    if (shouldMiss) await page.getByRole("button", { name: "Next" }).click();
    else {
      await expect(page.getByRole("status")).toContainText(/Nom!|Right!/);
      await page.clock.runFor(1200); // moves on by itself
    }
    shouldMiss = false;
  }
  return tips;
}

test("a round feeds Hop, and progress is still there after closing the page", async ({ page }) => {
  await openAt(page, noon);
  await expect(page.getByText("Satiation 45%")).toBeVisible();
  await expect(page.getByText("Hop is getting peckish")).toBeVisible();

  await playRound(page);
  await expect(page.getByRole("heading", { name: "Hop ate 6 bites of ambrosia!" })).toBeVisible();
  await expect(page.getByText("6 of 6 right")).toBeVisible();
  await page.getByRole("button", { name: "Back to Hop" }).click();

  await page.reload();
  await expect(page.getByText("Satiation 100%")).toBeVisible();
  await expect(page.getByText("4/12 words met")).toBeVisible();
  await expect(page.getByRole("button", { name: "10 coins, shop" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Day streak: 1" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Practise" })).toBeVisible();
});

test("the welcome page and link previews carry the branding line", async ({ page, request }) => {
  await openNew(page, noon);
  await expect(page.locator(".branding li")).toHaveText(["Science-backed", "Ad-free", "Open-source", "Human-translated"]);
  for (const path of ["/", "/play/"]) {
    const html = await (await request.get(path)).text();
    expect(html).toContain('name="description" content="Science-backed, ad-free, open-source, human-translated."');
  }
});

test("a missed word comes back for a second try", async ({ page }) => {
  await openAt(page, noon);
  await playRound(page, { missFirst: true });
  await expect(page.getByText("6 of 7 right")).toBeVisible();
});

test("Hop gets hungry while away, sleeps at night, and wakes up hungry", async ({ page }) => {
  await openAt(page, new Date("2026-11-15T20:00:00-06:00"));
  await playRound(page);
  await page.getByRole("button", { name: "Back to Hop" }).click();
  await expect(page.getByRole("img", { name: "Hop, happy" })).toBeVisible();

  await page.clock.fastForward("02:00:00");
  await expect(page.getByRole("img", { name: "Hop, sleeping" })).toBeVisible();
  await expect(page.getByText("¡Buenas noches!")).toBeVisible();

  await page.clock.fastForward("04:00:00");
  await expect(page.getByText("Hop's stomach started rumbling and they woke up!")).toBeVisible();
  await expect(page.getByRole("button", { name: /Feed Hop/ })).toBeVisible();
});

test("Escape closes a Linguist's Tip and not the round, and the tip waits until luna is answered", async ({ page }) => {
  const learned = { level: 1, due: noon.getTime(), rightCount: 1, wrongCount: 0, lastSeen: noon.getTime() };
  const progress = { es: Object.fromEntries(basics.words.slice(0, 4).map(({ id }) => [id, learned])) };
  await openAt(page, noon, { progress, packId: "basics", ownedPacks: ["starter"] });
  const tip = page.getByRole("dialog", { name: "Linguist's Tip" });
  for (const _ of ["first visit", "closed before answering"]) {
    await page.getByRole("button", { name: /Feed Hop/ }).click();
    while (!(await page.getByRole("heading", { name: "la luna" }).isVisible())) {
      const gotIt = page.getByRole("button", { name: "Got it" });
      if (await gotIt.isVisible()) await gotIt.click();
      const answer = await rightAnswer(page);
      await page.locator(".option", { hasText: answer }).first().click();
      await page.clock.runFor(1200);
    }
    await page.getByRole("button", { name: "Got it" }).press("Enter");
    await expect(tip).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(tip).toHaveCount(0);
    await expect(page.getByText("What does this mean?")).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();
  }
});

test("the keyboard plays a round", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await openAt(page, noon);
  await page.getByRole("button", { name: /Feed Hop/ }).press("Enter");
  await page.keyboard.press("Enter"); // Got it
  await page.keyboard.press("1");
  await expect(page.getByRole("status")).not.toBeEmpty();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/New word|How do you say/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("1/12 words met")).toBeVisible();
});

test("a saved copy brings progress back after starting over", async ({ page }) => {
  await openAt(page, noon);
  await playRound(page);
  await page.getByRole("button", { name: "Back to Hop" }).click();
  await page.getByRole("button", { name: "Settings" }).click();

  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save a copy" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("glossolalia-2026-11-15.json");
  const copy = await readFile(await download.path());
  const { answers } = JSON.parse(copy.toString()).history;
  expect(answers.word).toHaveLength(6);
  expect(answers.correct).toEqual(Array(6).fill(true));
  expect(new Set(answers.run).size).toBe(1);

  await page.getByRole("button", { name: "Reset everything…" }).click();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await page.getByRole("button", { name: "Begin" }).click();
  await page.getByRole("button", { name: "Adopt Hop" }).click();
  await page.getByRole("button", { name: "Feed Hop" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(page.getByText("0/20 words met")).toBeVisible();

  await page.getByRole("button", { name: "Settings" }).click();
  const load = (name: string, buffer: Buffer) =>
    page
      .locator("input[type=file]")
      .setInputFiles({ name, mimeType: "application/json", buffer });
  await load("notes.json", Buffer.from("{}"));
  await expect(page.getByText("That file isn't a Glossolalia save")).toBeVisible();
  await load("copy.json", copy);
  await expect(page.getByText("This copy has 4 words met and 10 coins.")).toBeVisible();
  await page.getByRole("button", { name: "Load it" }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByText("4/12 words met")).toBeVisible();
  expect((await storedAnswers(page)).map(({ time }) => time)).toEqual(answers.time);

  // The same copy again, after more answers: it's still the same game, so they're kept.
  await playRound(page);
  await page.getByRole("button", { name: "Back to Hop" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  await load("copy.json", copy);
  await page.getByRole("button", { name: "Load it" }).click();
  await expect(page.getByText("Loaded. Welcome back!")).toBeVisible();
  expect(await storedAnswers(page)).toHaveLength(12);
});

test("a second tab keeps up with the first", async ({ page, context }) => {
  await openAt(page, noon);
  const other = await context.newPage();
  await other.clock.install({ time: noon });
  await other.goto("/");
  await playRound(page);
  await expect(other.getByText("4/12 words met")).toBeAttached();
});

test("the game still plays when the browser blocks saving", async ({ page }) => {
  await page.addInitScript(() => {
    indexedDB.open = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
  });
  await openNew(page, noon);
  await page.getByRole("button", { name: "Begin" }).click();
  await page.getByRole("button", { name: "Adopt Hop" }).click();
  await playRound(page);
  await expect(page.getByRole("heading", { name: "Hop ate 6 bites of ambrosia!" })).toBeVisible();
  await page.getByRole("button", { name: "Back to Hop" }).click();
  await expect(page.getByText("This browser isn't letting Glossolalia save.")).toBeVisible();
});

test("Oli has their own satiation, snack and sleep, and Hop waits at home", async ({ page }) => {
  await openAt(page, noon, { resting: { octopus: { name: "Oli", look: {}, satiation: 100 } } });
  await page.getByRole("button", { name: "Swap Daemon" }).click();
  await expect(page.getByRole("button", { name: /Hop.*Satiation 45%.*With you now/ })).toBeVisible();
  await page.getByRole("button", { name: /Oli.*Satiation 100%/ }).click();
  await expect(page.getByRole("heading", { name: "Oli" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Oli, sleeping" })).toBeVisible(); // naps at midday

  await page.clock.fastForward("06:00:00");
  await expect(page.getByText("Satiation 50%")).toBeVisible();
  await playRound(page, { creature: "Oli" });
  await expect(page.getByRole("heading", { name: "Oli ate 6 bites of ambrosia!" })).toBeVisible();
  await page.getByRole("button", { name: "Back to Oli" }).click();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Oli" })).toBeVisible();
  await page.getByRole("button", { name: "Swap Daemon" }).click();
  await page.getByRole("button", { name: /Hop.*Satiation 45%/ }).click();
  await expect(page.getByText("Hop is getting peckish")).toBeVisible();
  await expect(page.getByText("4/12 words met")).toBeVisible();
});

test("a save from before Oli still loads", async ({ page }) => {
  await openAt(page, noon);
  const at = noon.getTime();
  await putSave(page, {
    app: "glossolalia",
    version: 1,
    game: {
      creature: { species: "hyrax", name: "Hop", satiation: 80, fedAt: at },
      language: "es",
      packId: "starter",
      progress: { es: { hello: { level: 1, due: at, rightCount: 1, wrongCount: 0, lastSeen: at } } },
      coins: [{ amount: 10, reason: "fill-up", date: at }],
      streak: { days: 3, lastDay: "2026-11-15" },
      snacksEaten: 6,
      roundsPlayed: 1,
      startedAt: at,
      sounds: true,
    },
  });
  await page.reload();
  await expect(page.getByText("Satiation 80%")).toBeVisible();
  await expect(page.getByText("1/12 words met")).toBeVisible();
  await expect(page.getByRole("button", { name: "10 coins, shop" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Day streak: 3" })).toBeVisible();
});

test("a save this version can't read is kept, not replaced", async ({ page }) => {
  await openAt(page, noon);
  await putSave(page, { app: "glossolalia", version: 99 });
  await page.reload();
  const heading = page.getByRole("heading", { name: "can't read your saved progress" });
  await expect(heading).toBeVisible();
  await page.reload();
  await expect(heading).toBeVisible();
});

const coins = (amount: number) => [{ amount, reason: "motherlode", date: noon.getTime() }];

const miniPackTitles = ["Colors of Creation 2", "Aquatic Adventures 1", "Daily Dictionary 1"];

/** Buys one of the three, and watches the others merge. */
async function chooseMiniPack(page: Page, title: string) {
  const sale = page.getByRole("dialog", { name: "On sale" });
  await expect(sale).toContainText("it looks like there's a sale!");
  await sale.getByRole("button", { name: "See the packs" }).click();
  const choice = page.getByRole("dialog", { name: "Choose a pack" });
  await expect(choice).toContainText("choose-your-own-vocabulary game");
  await expect(page.getByRole("button", { name: /50% sale!.*was 10/ })).toHaveCount(3);
  await expect(page.getByRole("button", { name: /Terran Creatures 1/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Dress-up" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Friends" })).toBeDisabled();
  await page.getByRole("button", { name: new RegExp(`${title}.*5 words`) }).click();
  await page.getByRole("button", { name: "Buy for 5 coins" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Buy for 5 coins" }).click();
  const merge = page.getByRole("dialog", { name: /isn't that just like Polyglossia!/ });
  for (const other of miniPackTitles) {
    await expect(merge.getByText(other)).toHaveCount(other === title ? 0 : 1);
  }
  return merge;
}

for (const title of miniPackTitles) {
  test(`a new player learns cognates, then colors, wins an expedition, and chooses ${title}`, async ({ page }) => {
    await openNew(page, noon);
    await page.getByRole("button", { name: "Begin" }).click();
    await page.getByText("Octopus Daemon", { exact: true }).click();
    await expect(page.getByText("With a taste for ambrosia and adventure")).toBeVisible();
    await expect(page.getByText("Eight clever arms, three hearts.")).toBeVisible();
    await expect(page.getByText(/ambrosia/)).toHaveCount(1); // not again for each Daemon
    await page.getByText("Kangaroo Daemon", { exact: true }).click();
    await expect(page.getByRole("button", { name: "Adopt Kix" })).toBeVisible();
    await page.getByText("Hyrax Daemon", { exact: true }).click();
    await page.getByLabel("Name your Hyrax Daemon").fill("Pip");
    await expect(page.getByRole("radio", { name: "they/them" })).toBeChecked();
    await page.getByText("she/her", { exact: true }).click();
    await page.getByRole("button", { name: "Adopt Pip" }).click();

    // The welcome leads straight to the first feeding.
    await expect(page.getByRole("heading", { name: "Welcome to Polyglossia!" })).toBeVisible();
    await expect(page.getByText("I'm Pip, your Tutor Daemon.")).toBeVisible();
    expect(await playRound(page, { creature: "Pip" })).toBe(1);
    await page.getByRole("button", { name: "Back to Pip" }).click();
    const swap = page.getByRole("dialog", { name: "Time to swap packs" });
    await expect(swap).toBeVisible();
    await expect(page.getByText("Satiation 75%")).toBeVisible();
    const setOut = page.getByRole("button", { name: /Set out on an expedition/ });
    await expect(setOut).toBeDisabled();
    await expect(setOut).toContainText("Opens when you know 10 words (5 so far)");
    const shutShop = page.getByRole("button", { name: /The shop opens after your first expedition/ });
    await expect(shutShop).toBeDisabled();
    const parchment = page.getByRole("button", { name: /Parchment of Polyglossia/ });
    await expect(parchment).toBeDisabled();

    // The second lesson waits for the colors.
    await swap.getByRole("button", { name: "Got it" }).click();
    await expect(page.getByRole("button", { name: /Feed Pip/ })).toBeDisabled();
    await page.getByRole("button", { name: /Cognates of Creation.*words met/ }).click();
    await page.getByRole("button", { name: /Colors of Creation.*0 of 5 met/ }).click();
    await expect(page.getByRole("dialog", { name: "One more round" })).toBeVisible();

    await playRound(page, { creature: "Pip" });
    await page.getByRole("button", { name: "Back to Pip" }).click();
    await expect(page.getByText("Satiation 100%")).toBeVisible();
    await expect(page.getByText("5/5")).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Time to set out!" })).toBeVisible();

    // The expedition is the only way on.
    const packs = page.getByRole("button", { name: /Colors of Creation.*words met/ });
    const feed = page.getByRole("button", { name: /^(Feed Pip|Practise)/ });
    await expect(packs).toBeDisabled();
    await expect(feed).toBeDisabled();

    // A lost expedition doesn't open the shop; a won one does.
    const known = new Set(introWords);
    await setOut.click();
    await expect(page.getByText("a sentence in Spanish that describes it")).toBeVisible();
    await page.getByRole("button", { name: "Leave the expedition" }).click();
    await setOut.click(); // leaving doesn't count as reading it
    await page.getByRole("button", { name: "Let's go" }).click();
    for (let strike = 0; strike < 3; strike++) await playStop(page, false, known);
    await expect(page.getByText("back from our adventure")).toHaveCount(0);
    await page.getByRole("button", { name: "Back to Pip" }).click();
    await expect(shutShop).toBeDisabled();
    await expect(packs).toBeDisabled();
    await expect(feed).toBeDisabled();
    await setOut.click();
    for (let stop = 0; stop < 5; stop++) await playStop(page, true, known);
    await expect(page.getByText("We're back from our adventure!")).toContainText("unlocked by learning more words!");
    await expect(page.getByRole("heading", { name: "We made it back home!" })).toHaveClass("visually-hidden");
    await expect(page.getByRole("button", { name: "Set out again" })).toHaveCount(0);
    await page.getByRole("button", { name: "Back to Pip" }).click();

    await expect(page.getByRole("dialog", { name: "The shop is open!" })).toBeVisible();
    await expect(parchment).toBeDisabled();
    await expect(packs).toBeDisabled();
    await expect(page.getByText("sale")).toHaveCount(0); // the shop announces it
    await page.getByRole("button", { name: "15 coins, shop" }).click();
    const merge = await chooseMiniPack(page, title);
    if (title === "Aquatic Adventures 1") {
      // Closing the page halfway through loses nothing.
      await page.reload();
      await page.getByRole("dialog", { name: "You have coins left" }).getByRole("button").click();
      await page.getByRole("button", { name: "10 coins, shop" }).click();
    } else {
      await merge.getByRole("button", { name: "Got it" }).click();
      await expect(page.getByRole("button", { name: /Rejected Vocab.*10 words.*after the tutorial/ })).toBeVisible();
      await expect(page.getByRole("button", { name: /Terran Creatures 1.*10 words.*after the tutorial/ })).toBeVisible();
      for (const other of miniPackTitles) {
        await expect(page.getByRole("button", { name: new RegExp(`${other}.*5 words`) })).toHaveCount(other === title ? 1 : 0);
      }
      // The only way on is the tab with the hat.
      const next = page.getByRole("dialog", { name: "One more on sale" });
      await expect(next).toBeVisible();
      await expect(next.getByRole("button")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(next).toBeVisible();
      await expect(page.getByRole("button", { name: "Friends" })).toBeDisabled();
      await page.getByRole("button", { name: "Dress-up" }).click();
    }
    await expect(page.getByRole("dialog", { name: "The G cap" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Packs" })).toBeDisabled();
    await expect(page.getByRole("button", { name: /Gold sparkles/ })).toBeDisabled();
    await page.getByRole("button", { name: /G cap/ }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText("Trying on: G cap")).toBeVisible();
    await page.getByRole("button", { name: "Buy for 5 coins" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Buy for 5 coins" }).click();
    await expect(page.getByRole("button", { name: /G cap.*Wearing/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Packs" })).toBeEnabled();

    await expect(page.getByRole("button", { name: /Gold sparkles/ })).toBeEnabled();
    await page.getByRole("button", { name: "Back", exact: true }).click();
    await page.getByRole("dialog", { name: `${title} is yours!` }).getByRole("button").click();
    await expect(page.getByRole("dialog", { name: "The Parchment of Polyglossia" })).toBeVisible();
    await parchment.click();
    await expect(page.getByText("10 of 30 words learned")).toBeVisible();
    await page.getByRole("button", { name: "Back", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(parchment).toBeEnabled();
    await expect(packs).toBeEnabled();
    await expect(feed).toBeEnabled();
    await expect(page.getByRole("button", { name: "5 coins, shop" })).toBeVisible();

    // Another win pays for the rest.
    await setOut.click();
    for (let stop = 0; stop < 5; stop++) await playStop(page, true);
    await page.getByRole("button", { name: "Back to Pip" }).click();
    await page.getByRole("button", { name: "10 coins, shop" }).click();
    await page.getByRole("button", { name: "Packs" }).click();
    await page.getByRole("button", { name: /Rejected Vocab.*10 words/ }).click();
    await page.getByRole("button", { name: "Buy for 10 coins" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Buy for 10 coins" }).click();
    await expect(page.getByRole("button", { name: /Rejected Vocab.*Learning now/ })).toBeVisible();
  });
}

test("closing the page during the tutorial's shopping comes back to the same step", async ({ page }) => {
  await openNew(page, noon);
  const learned = { level: 1, due: noon.getTime(), rightCount: 1, wrongCount: 0, lastSeen: noon.getTime() };
  const save = savedAt(noon, {
    creature: { species: "hyrax", name: "Hop", pronouns: "they", look: {}, satiation: 100, fedAt: noon.getTime() },
    packId: "colors",
    ownedPacks: ["basics", "colors"],
    tutorial: { seen: [] },
    progress: { es: Object.fromEntries(introWords.map((id) => [id, learned])) },
    coins: [{ amount: 15, reason: "expedition", date: noon.getTime() }],
    wordsOff: {},
    sawExpeditionGuide: true,
    sawScryWarning: false,
  });
  await putSave(page, { ...save, version: 11 });
  const tip = (name: string) => page.getByRole("dialog", { name });
  const comeBack = async (shop: string) => {
    await page.reload();
    await page.getByRole("button", { name: shop }).click();
  };

  await comeBack("15 coins, shop");
  await expect(tip("On sale")).toBeVisible();
  await comeBack("15 coins, shop");
  await tip("On sale").getByRole("button").click();
  await expect(tip("Choose a pack")).toBeVisible();
  await comeBack("15 coins, shop");
  await page.getByRole("button", { name: "Packs", exact: true }).click(); // the tab works as well as the tip's button
  // On a small phone the words scroll, from the top, and the button stays in view.
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(tip("Choose a pack").getByRole("heading")).toBeInViewport({ ratio: 1 });
  await expect(tip("Choose a pack").getByRole("button", { name: "Got it" })).toBeInViewport({ ratio: 1 });
  await page.setViewportSize(size);
  await tip("Choose a pack").getByRole("button", { name: "Got it" }).click();
  await expect(page.getByText("choose-your-own-vocabulary game")).toBeVisible();
  await page.getByRole("button", { name: /Daily Dictionary 1.*5 words/ }).click();
  await expect(page.getByText(/^\d+ new sentences? to encounter$/)).toBeVisible();
  await page.getByRole("button", { name: "Buy for 5 coins" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Buy for 5 coins" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Got it" }).click();
  await expect(tip("One more on sale")).toBeVisible();

  // With the pack bought, the shop opens at the hat.
  await comeBack("10 coins, shop");
  await tip("The G cap").getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: /G cap/ }).click();
  await comeBack("10 coins, shop");
  await expect(tip("The G cap")).toBeVisible();
});

test("a change is kept when the page reloads straight after it", async ({ page }) => {
  await openAt(page, noon);
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: "MOTHERLODE" }).evaluate((button: HTMLElement) => {
    button.click();
    setTimeout(() => location.reload());
  });
  await page.waitForEvent("load");
  await expect(page.getByRole("button", { name: "500 coins, shop" })).toBeVisible();
});

test("MOTHERLODE pays for Oli", async ({ page }) => {
  await openAt(page, noon);
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: "MOTHERLODE" }).click();
  await expect(page.getByRole("img", { name: "500 coins" })).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();

  await page.getByRole("button", { name: "Swap Daemon" }).click();
  await page.getByRole("button", { name: "More friends to be found!" }).click();
  await page.getByRole("button", { name: /Oli/ }).click();
  await page.getByRole("button", { name: "Adopt for 200 coins" }).click();
  await page.getByRole("dialog").getByText("he/him", { exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Adopt for 200 coins" }).click();
  await page.getByRole("button", { name: "Switch to Oli now" }).click();
  await expect(page.getByRole("button", { name: /Oli.*With you now/ })).toBeVisible();

  await expect(page.getByRole("img", { name: "300 coins", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Oli" })).toBeVisible();
  await page.clock.fastForward("06:00:00");
  await playRound(page, { creature: "Oli" });
  await expect(page.getByRole("heading", { name: "Oli ate 6 bites of ambrosia!" })).toBeVisible();
});

test("pronouns can be changed in settings, for each creature", async ({ page }) => {
  await openAt(page, new Date("2026-11-15T20:00:00-06:00"), {
    resting: { octopus: { name: "Oli", look: {}, satiation: 100 } },
  });
  await playRound(page);
  await page.getByRole("button", { name: "Back to Hop" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  const hop = page.getByRole("group", { name: "Hop's pronouns" });
  await expect(hop.getByRole("radio", { name: "they/them" })).toBeChecked();
  await hop.getByText("it/its", { exact: true }).click();
  await page.getByRole("group", { name: "Oli's pronouns" }).getByText("she/her").click();
  await page.getByRole("button", { name: "Done" }).click();

  await page.clock.fastForward("06:00:00");
  await expect(page.getByText("Hop's stomach started rumbling and it woke up!")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(hop.getByRole("radio", { name: "it/its" })).toBeChecked();
  await expect(
    page.getByRole("group", { name: "Oli's pronouns" }).getByRole("radio", { name: "she/her" }),
  ).toBeChecked();
});

test("settings link to Ko-fi and Bran's website without loading anything from them", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await openAt(page, noon);
  await page.getByRole("button", { name: "Settings" }).click();
  for (const [name, href] of [
    ["Donate on Ko-fi", "https://ko-fi.com/drbran"],
    ["Bran's website", "https://branpap.com"],
  ] as const) {
    const link = page.getByRole("link", { name });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
  }
  expect(requests.filter((url) => /ko-fi|branpap/.test(url))).toEqual([]);
});

test("settings open the page on strange sentences, and closing it goes back", async ({ page }) => {
  const title = "Why is the Mummy Playing the Piano? The Science of Glossolalia";
  await openAt(page, noon);
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: title }).click();
  const about = page.getByRole("dialog", { name: title });
  await expect(about.getByRole("heading", { name: "About the Developer" })).toBeVisible();
  await expect(about.getByRole("emphasis")).toHaveText("feel");
  await about.getByRole("button", { name: "Done" }).click();
  await expect(about).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
});

test("too few coins says how many more", async ({ page }) => {
  await openAt(page, noon, { coins: coins(10) });
  await page.getByRole("button", { name: "10 coins, shop" }).click();
  await page.getByRole("button", { name: /Gold sparkles/ }).click();
  await expect(page.getByText("30 coins · 20 more to go.")).toBeVisible();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByText("30 coins · 20 more to go.")).toHaveCount(0);
});

test("an older save trades its world packs for Basics", async ({ page }) => {
  await openAt(page, noon, { packId: "world_animals", ownedPacks: ["starter", "world_animals"] });
  await expect(page.getByText("0/20")).toBeVisible();
  await expect(page.getByRole("button", { name: /Set out on an expedition/ })).toBeDisabled();
  await page.getByRole("button", { name: /Cognates of Creation.*words met/ }).click();
  await expect(page.getByRole("button", { name: /Greetings.*0 of 12 met/ })).toBeVisible();
});

const metWords = {
  es: Object.fromEntries(
    [...basics.words, ...colors.words].map(({ id }) => [
      id,
      { level: 1, due: noon.getTime(), rightCount: 1, wrongCount: 0, lastSeen: noon.getTime() },
    ]),
  ),
};

/** Answers the stop on screen, right or wrong, and goes on. Checks that only `known` words appear. */
async function playStop(page: Page, isRight: boolean, known?: Set<string>) {
  await answerStop(page, isRight, known);
  // The answer slides up over the button. Nobody presses it that soon, but a test can, and the
  // press is lost if it ends on the answer.
  await page.locator(".options").evaluate((options) =>
    Promise.allSettled(options.getAnimations({ subtree: true }).map(({ finished }) => finished)),
  );
  await page.getByRole("button", { name: /^(Onward|Finish)$/ }).click();
}

/** Answers the stop on screen, and returns the right answer, the one chosen and the scene. */
async function answerStop(page: Page, isRight: boolean, known?: Set<string>) {
  await expect(page.locator(".stop-scene")).toHaveCount(1);
  const sentence = await page.locator(".scene-sentence").innerText();
  const scene = scenes.find((candidate) => candidate.sentence === sentence)!;
  if (known) {
    for (const word of Object.values(scene.words)) {
      const entry: { kind: string; wordId?: string } = lexicon[word as keyof typeof lexicon];
      expect(known).toContain(entry.wordId);
    }
  }
  const asked = await page.locator(".ask b").allInnerTexts();
  const answer = asked[0] ? lexicon[asked[0] as keyof typeof lexicon].english : scene.english;
  const labels = await page.locator(".option > span:not(.visually-hidden)").allInnerTexts();
  const right = labels.indexOf(answer);
  expect(right).toBeGreaterThanOrEqual(0);
  await page.locator(".option").nth(isRight ? right : (right + 1) % 4).click();
  await expect(page.getByRole("status")).toContainText(isRight ? "Right!" : "Strike!");
  return { answer, chosen: labels[isRight ? right : (right + 1) % 4]!, scene, asksWord: !!asked[0] };
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`answers come into view by themselves on a phone, with motion: ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    // What Safari's toolbars leave of an iPhone's screen.
    await page.setViewportSize({ width: 402, height: 687 });
    await openAt(page, noon, { progress: metWords });
    await page.getByRole("button", { name: /Set out on an expedition/ }).click();
    await page.getByRole("button", { name: "Let's go" }).click();
    for (const isRight of [true, false, true, false, true]) {
      const { answer, chosen, scene, asksWord } = await answerStop(page, isRight);
      // The right answer comes first, then the player's own if it was wrong. The rest are gone.
      const options = page.locator(".options").getByRole("button");
      await expect(options).toHaveCount(isRight ? 1 : 2);
      await expect(options.first()).toContainText(answer);
      await expect(options.first()).toContainText("Correct");
      if (!isRight) {
        await expect(options.last()).toContainText(chosen);
        await expect(options.last()).toContainText("Your answer");
      }
      if (asksWord) await expect(page.getByRole("status")).toContainText(scene.english);
      const onward = page.getByRole("button", { name: /^(Onward|Finish)$/ });
      await expect(onward).toBeFocused();
      await expect(onward).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole("status")).toBeInViewport({ ratio: 1 });
      await expect(options.first()).toBeInViewport({ ratio: 1 });
      await onward.click();
    }
  });
}

/** What the intro teaches: enough for a short expedition, and too few for regions. */
const fewWords = { es: Object.fromEntries(Object.entries(metWords.es).filter(([id]) => introWords.includes(id))) };

test("five stops with fewer than three strikes win 5 coins", async ({ page }) => {
  await openAt(page, noon, { progress: fewWords });
  await page.getByRole("button", { name: /Set out on an expedition/ }).click();
  await page.getByRole("button", { name: "Let's go" }).click();
  for (const isRight of [true, false, true, false, true]) await playStop(page, isRight);
  const heading = page.getByRole("heading", { name: "We made it back home!" });
  await expect(heading).toBeVisible();
  await expect(heading).not.toHaveClass("visually-hidden");
  await page.getByRole("button", { name: "Back to Hop" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "5 coins, shop" })).toBeVisible();

  const answers = await storedAnswers(page);
  expect(answers.map(({ correct }) => correct)).toEqual([true, false, true, false, true]);
  for (const { exercise, word, sentence, ms } of answers) {
    expect(exercise).toBe(word ? "sceneWord" : "sceneSentence");
    expect(sentence).toMatch(/^es-\d+\./);
    expect(ms).toBeLessThan(60_000);
  }
});

test("three strikes end the expedition without coins", async ({ page }) => {
  await openAt(page, noon, { progress: fewWords });
  await page.getByRole("button", { name: /Set out on an expedition/ }).click();
  await page.getByRole("button", { name: "Let's go" }).click();
  for (let strike = 0; strike < 3; strike++) await playStop(page, false);
  await expect(page.getByRole("heading", { name: "Three strikes!" })).toBeVisible();
  await page.getByRole("button", { name: "Set out again" }).click();
  await expect(page.getByRole("img", { name: "Stop 1 of 5" })).toBeVisible();
  await page.getByRole("button", { name: "Leave the expedition" }).click();
  await expect(page.getByRole("button", { name: "0 coins, shop" })).toBeVisible();
});

test("at the end of a region the player can keep going or head home with the bag", async ({ page }) => {
  await openAt(page, noon, { progress: metWords });
  const setOut = page.getByRole("button", { name: /Set out on an expedition/ });
  await expect(setOut).toContainText("Regions of 7 stops");
  await setOut.click();
  await page.getByRole("button", { name: "Let's go" }).click();
  await playStop(page, false);
  for (let stop = 0; stop < 6; stop++) await playStop(page, true);
  await expect(page.getByRole("heading", { name: "Region 1 done!" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Head home" })).toContainText("Keep 5 coins");
  await page.getByRole("button", { name: "Keep going" }).click();

  // Strikes and the bag come along, and leaving asks first.
  await expect(page.getByRole("img", { name: "Stop 1 of 7" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Strikes: 1 of 3" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Coins in the bag: 5" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toContainText("The 5 coins in the bag will be left behind");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  for (let stop = 0; stop < 7; stop++) await playStop(page, true);
  await page.getByRole("button", { name: "Head home" }).click();
  await expect(page.getByRole("img", { name: "Earned 15 coins" })).toBeVisible();
  await page.getByRole("button", { name: "Back to Hop" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "15 coins, shop" })).toBeVisible();
});

test("foraging wins a strike back for some coins, once per region", async ({ page }) => {
  await openAt(page, noon, { progress: metWords });
  await page.getByRole("button", { name: /Set out on an expedition/ }).click();
  await page.getByRole("button", { name: "Let's go" }).click();
  await playStop(page, false);
  for (let stop = 0; stop < 6; stop++) await playStop(page, true);
  const button = page.getByRole("button", { name: /^Forage/ });
  await expect(button).toContainText("for 1 to 2 of your coins");
  await button.click();

  // Turning the statue down costs nothing.
  await page.getByRole("button", { name: "Back to camp" }).click();
  await button.click();
  await expect(page.getByRole("img", { name: "Coins in the bag: 5" })).toBeVisible();
  await page.getByRole("button", { name: "Pay the statue" }).click();
  await expect(page.getByRole("img", { name: /Coins in the bag: [34]$/ })).toBeVisible();

  const sentence = (await page.locator(".scene-sentence").innerText()).replace(/^\S+ /, "");
  const { english } = forage.prompts.find(({ phrase }) => phrase === sentence)!;
  await expect(page.locator(".forage-item")).toHaveCount(3);
  // Nothing gives the answer away until the creature is back with it.
  const early = await page.getByRole("button", { name: english, exact: true }).evaluate((item) => {
    (item as HTMLElement).click();
    return {
      marked: document.querySelectorAll(".found, .bitten").length,
      status: document.querySelector("[role=status]")!.textContent,
      strikes: document.querySelector(".strikes")!.getAttribute("aria-label"),
    };
  });
  expect(early).toEqual({ marked: 0, status: expect.stringMatching(/^Coins paid to the statue: \d$/), strikes: "Strikes: 1 of 3" });
  await expect(page.getByRole("status")).toContainText("You won back a strike.");
  await expect(page.getByRole("img", { name: "Strikes: 0 of 3" })).toBeVisible();
  await page.getByRole("button", { name: "Back to camp" }).click();
  await expect(button).toBeDisabled();
  await expect(button).toContainText("Only once per region");
  expect((await storedAnswers(page)).at(-1)).toMatchObject({ exercise: "forage", correct: true });
});

test("after a wrong pick, the missed ambrosia on the bush loses its disguise too", async ({ page }) => {
  await openAt(page, noon, { progress: metWords });
  await page.getByRole("button", { name: /Set out on an expedition/ }).click();
  await page.getByRole("button", { name: "Let's go" }).click();
  await playStop(page, false);
  for (let stop = 0; stop < 6; stop++) await playStop(page, true);
  await page.getByRole("button", { name: /^Forage/ }).click();
  await page.getByRole("button", { name: "Pay the statue" }).click();
  const sentence = (await page.locator(".scene-sentence").innerText()).replace(/^\S+ /, "");
  const { english } = forage.prompts.find(({ phrase }) => phrase === sentence)!;
  await page.locator(`.forage-item:not([aria-label="${english}"])`).first().click();
  await expect(page.getByRole("status")).toContainText("That wasn't ambrosia.");
  await expect(page.locator(".plucked .bitten")).toHaveCount(1);
  await expect(page.getByRole("button", { name: english, exact: true }).locator(".found")).toHaveCount(1);
  await expect(page.getByRole("img", { name: "Strikes: 1 of 3" })).toBeVisible();
});

test("a third strike in the second region loses the first one's coins", async ({ page }) => {
  await openAt(page, noon, { progress: metWords });
  await page.getByRole("button", { name: /Set out on an expedition/ }).click();
  await page.getByRole("button", { name: "Let's go" }).click();
  for (let stop = 0; stop < 7; stop++) await playStop(page, true);
  await page.getByRole("button", { name: "Keep going" }).click();
  for (let strike = 0; strike < 3; strike++) await playStop(page, false);
  await expect(page.getByText("Home empty-handed, but with lots of new knowledge!")).toBeVisible();
  await expect(page.getByText("Coins left behind: 5")).toBeVisible();
  await page.getByRole("button", { name: "Back to Hop" }).click();
  await expect(page.getByRole("button", { name: "0 coins, shop" })).toBeVisible();
});

test("words turned off in the Parchment stay out of the game until they're on again", async ({ page }) => {
  await openAt(page, noon, { progress: metWords });
  await page.getByRole("button", { name: "Parchment of Polyglossia" }).click();
  await expect(page.getByText("25 of 47 words learned, 0 mastered")).toBeVisible();
  const count = async () => Number(await page.locator(".sentence-count").innerText());
  const everything = await count();

  // One word off, and the count falls.
  const cat = page.getByRole("switch", { name: /el gato/ });
  await cat.click();
  await expect(cat).not.toBeChecked();
  expect(await count()).toBeLessThan(everything);

  // Everything off, and home says why nothing can start.
  await page.getByRole("button", { name: "Turn all off" }).click();
  await expect(page.getByText("An expedition needs at least 5.")).toBeVisible();
  await expect(page.getByText("Feeding needs at least 4 words on.")).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("button", { name: /Feed Hop.*Too few words are on/ })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /Set out on an expedition/ }).click();

  // The locked button leads back here, and turning them on opens everything again.
  await page.getByRole("button", { name: "Turn Cognates of Creation on" }).click();
  await page.getByRole("button", { name: "Turn Colors of Creation on" }).click();
  await page.getByRole("button", { name: "Turn Colors of Creation 2 on" }).click();
  await page.getByRole("button", { name: "Turn Hyrax Starter on" }).click();
  await expect(cat).toBeChecked();
  expect(await count()).toBe(everything);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByRole("button", { name: /Set out on an expedition/ }).click();
  await page.getByRole("button", { name: "Let's go" }).click();
  await expect(page.getByRole("img", { name: "Stop 1 of 7" })).toBeVisible();
});

test("the sentences can be scried from the Parchment, with a spoiler warning the first time", async ({ page }) => {
  await openAt(page, noon);
  await page.getByRole("button", { name: "Parchment of Polyglossia" }).click();
  const scry = page.getByRole("button", { name: "Scry the sentences of Polyglossia" });
  const title = page.getByRole("heading", { name: "Sentences of Polyglossia" });

  // Saying no leaves the warning for next time.
  await scry.click();
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await scry.click();
  await page.getByRole("button", { name: "Scry", exact: true }).click();
  await expect(title).toBeVisible();

  // Every sentence is there, though this player knows no words.
  const listed = page.locator(".scry-list li");
  await expect(listed).toHaveCount(scenes.length);
  await page.getByRole("searchbox").fill("observar");
  const wanted = scenes.filter(({ words }) => Object.values(words).includes("observar"));
  await expect(listed).toHaveCount(wanted.length);
  await expect(listed.first()).toContainText("observa");
  await page.getByRole("searchbox").fill("xyz");
  await expect(page.getByText("No sentences found")).toBeVisible();

  await page.getByRole("button", { name: "Back to the Parchment" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Parchment of Polyglossia" }).click();
  await scry.click();
  await expect(title).toBeVisible();
});
