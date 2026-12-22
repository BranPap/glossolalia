import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import starter from "../../content/pack_starter.json" with { type: "json" };

const noon = new Date("2026-11-15T12:00:00-06:00");

async function openAt(page: Page, time: Date) {
  await page.clock.install({ time });
  await page.goto("/play/");
  await expect(page.getByRole("heading", { name: "Hop" })).toBeVisible();
}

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

/** What the right option says, worked out from the question on screen. */
async function rightAnswer(page: Page): Promise<string> {
  const prompt = page.locator(".prompt");
  const shown = await prompt.innerText();
  const pictures = await prompt.locator("img").evaluateAll((images) =>
    images.map((image) => image.getAttribute("alt")),
  );
  const entry = starter.words.find(
    ({ english, emoji, translations }) =>
      shown.split("\n").some((line) => line === english || line === translations.es.word) ||
      (emoji && pictures.includes(`Picture: ${emoji}`)),
  );
  if (!entry) throw new Error(`No word matches "${shown}" ${pictures}`);
  return shown.includes("What does this mean?") ? entry.english : entry.translations.es.word;
}

/** Plays to the summary, missing the first question if asked to. */
async function playRound(page: Page, { missFirst = false, creature = "Hop" } = {}) {
  await page.getByRole("button", { name: /^(Feed|Practise)/ }).click();
  let shouldMiss = missFirst;
  while (!(await page.getByRole("button", { name: `Back to ${creature}` }).isVisible())) {
    const gotIt = page.getByRole("button", { name: "Got it" });
    if (await gotIt.isVisible()) await gotIt.click();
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
}

test("a round feeds Hop, and progress is still there after closing the page", async ({ page }) => {
  await openAt(page, noon);
  await expect(page.getByText("Satiation 45%")).toBeVisible();
  await expect(page.getByText("Hop is getting peckish")).toBeVisible();

  await playRound(page);
  await expect(page.getByRole("heading", { name: "Hop ate 6 moonleaves!" })).toBeVisible();
  await expect(page.getByText("6 of 6 right")).toBeVisible();
  await page.getByRole("button", { name: "Back to Hop" }).click();

  await page.reload();
  await expect(page.getByText("Satiation 100%")).toBeVisible();
  await expect(page.getByText("4/12 words met")).toBeVisible();
  await expect(page.getByRole("img", { name: "10 coins" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Day streak: 1" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Practise" })).toBeVisible();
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

  await page.getByRole("button", { name: "Reset everything…" }).click();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByText("0/12 words met")).toBeVisible();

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
});

test("a second tab keeps up with the first", async ({ page, context }) => {
  await openAt(page, noon);
  const other = await context.newPage();
  await openAt(other, noon);
  await playRound(page);
  await expect(other.getByText("4/12 words met")).toBeAttached();
});

test("the game still plays when the browser blocks saving", async ({ page }) => {
  await page.addInitScript(() => {
    indexedDB.open = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
  });
  await openAt(page, noon);
  await expect(page.getByText("This browser isn't letting Glossolalia save.")).toBeVisible();
  await playRound(page);
  await expect(page.getByRole("heading", { name: "Hop ate 6 moonleaves!" })).toBeVisible();
});

test("Oli has their own satiation, snack and sleep, and Hop waits at home", async ({ page }) => {
  await openAt(page, noon);
  await page.getByRole("button", { name: "Swap creature" }).click();
  await expect(page.getByRole("button", { name: /Hop.*Satiation 45%.*With you now/ })).toBeVisible();
  await page.getByRole("button", { name: /Oli.*Satiation 100%/ }).click();
  await expect(page.getByRole("heading", { name: "Oli" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Oli, sleeping" })).toBeVisible(); // naps at midday

  await page.clock.fastForward("06:00:00");
  await expect(page.getByText("Satiation 50%")).toBeVisible();
  await playRound(page, { creature: "Oli" });
  await expect(page.getByRole("heading", { name: "Oli ate 6 star pearls!" })).toBeVisible();
  await page.getByRole("button", { name: "Back to Oli" }).click();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Oli" })).toBeVisible();
  await page.getByRole("button", { name: "Swap creature" }).click();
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
  await expect(page.getByRole("img", { name: "10 coins" })).toBeVisible();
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
