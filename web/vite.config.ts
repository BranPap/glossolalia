import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Sleep hours, greetings and streaks use local time, so the tests fix a time zone.
if (process.env.VITEST) process.env.TZ = "UTC";

export default defineConfig({
  plugins: [react()],
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
