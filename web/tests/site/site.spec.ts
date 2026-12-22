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
    await expect(page).toHaveURL("/play/");
    await expect(page.getByRole("heading", { name: "Welcome to Glossolalia!" })).toBeVisible();
    expect(problems).toEqual([]);
  });
}
