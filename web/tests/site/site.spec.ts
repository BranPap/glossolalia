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

test("the web app opens at /play/", async ({ page }) => {
  const problems = watchForProblems(page);
  await page.goto("/play/");
  await expect(page.getByRole("heading", { name: "Glossolalia" })).toBeVisible();
  await page.getByRole("link", { name: "Go to the exercises" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("button", { name: "Learn" })).toBeVisible();
  expect(problems).toEqual([]);
});

for (const [button, address] of [
  ["Learn", "/vocabLearn.html"],
  ["Memory Game", "/memoryCard.html"],
] as const) {
  test(`${button} still starts from the front page at ${address}`, async ({ page }) => {
    const problems = watchForProblems(page);
    await page.goto("/");
    await expect(page.locator("#countDisplay")).toHaveText(/Available items: [1-9]/);
    await page.locator("#targetLang").selectOption("Finnish");
    await page.getByRole("button", { name: button }).click();
    await expect(page).toHaveURL(`${address}?lang=English&target=Finnish&topic=animals`);
    await expect(page.locator("#jspsych-content")).not.toBeEmpty();
    expect(problems).toEqual([]);
  });
}
