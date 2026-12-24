import { expect, test } from "@playwright/test";

// The password screen lets automated browsers through, so these tests pose as an ordinary one.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false });
  });
});

for (const address of ["/", "/play/"]) {
  test(`${address} asks for the password on every visit`, async ({ page }) => {
    const field = page.getByLabel("Password");
    const welcome = page.getByRole("heading", { name: "Welcome to Glossolalia!" });

    await page.goto(address);
    await expect(field).toBeFocused();
    await expect(welcome).toBeHidden();

    await field.fill("ballenas");
    await page.getByRole("button", { name: "Enter" }).click();
    await expect(page.getByRole("alert")).toHaveText("That’s not the incantation.");
    await expect(welcome).toBeHidden();

    await field.fill("bransballenas80000");
    await field.press("Enter");
    await expect(welcome).toBeVisible();

    await page.reload();
    await expect(field).toBeVisible();
    await expect(welcome).toBeHidden();
  });
}
