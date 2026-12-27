import { expect, test, type Page } from "@playwright/test";

/** Collects script errors and any file of ours that fails to load. */
function watchForProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (
      url.hostname === "127.0.0.1" &&
      url.pathname !== "/favicon.ico" &&
      response.status() >= 400
    ) {
      problems.push(`${response.status()} ${url.pathname}`);
    }
  });
  return problems;
}

for (const address of ["/play/", "/"]) {
  test(`${address} opens the web app`, async ({ page }) => {
    const problems = watchForProblems(page);
    await page.goto(address);
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: "Welcome to Glossolalia!" })).toBeVisible();
    expect(problems).toEqual([]);
  });
}

test("an old /play/ link keeps the rest of its address and where the visitor came from", async ({ page }) => {
  await page.goto("/credits.html");
  await page.evaluate(() => {
    location.href = "/play/?from=friend#here";
  });
  await expect(page).toHaveURL("/?from=friend#here");
  expect(await page.evaluate(() => document.referrer)).toMatch(/\/credits\.html$/);
});

for (const address of ["/credits.html", "/play/credits.html"]) {
  test(`${address} links back to the game and to the licenses`, async ({ page, request }) => {
    await page.goto(address);
    for (const link of await page.locator('a[href^="/licenses/"]').all()) {
      expect((await request.get((await link.getAttribute("href"))!)).status()).toBe(200);
    }
    await page.getByRole("link", { name: "Back to Glossolalia" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: "Welcome to Glossolalia!" })).toBeVisible();
  });
}
