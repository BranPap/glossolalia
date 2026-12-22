import { defineConfig, devices } from "@playwright/test";

const port = 4173;

// These tests run against ../_site, the exact folder that gets published.
// Build it first with `npm run build:site`.
export default defineConfig({
  testDir: "tests/site",
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    timezoneId: "America/Mexico_City",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `python3 -m http.server ${port} --bind 127.0.0.1 --directory ../_site`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    stderr: "ignore", // python logs every request here
  },
});
