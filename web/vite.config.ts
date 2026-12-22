import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The app is served from glossolalia.app/play/, next to the jsPsych exercises.
  base: "/play/",
  plugins: [react()],
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
