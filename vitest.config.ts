import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  root: __dirname,
  test: {
    environment: "jsdom",
    setupFiles: ["./test-setup.ts"],
    include: [
      "src/**/*.test.ts",
      "ui/**/*.test.ts",
      "ui/**/*.test.tsx",
      "web/src/**/*.test.ts",
      "web/src/**/*.test.tsx",
    ],
    alias: {
      "open-tts/browser": path.resolve(__dirname, "src/browser/index.ts"),
      "open-tts/ui": path.resolve(__dirname, "ui/index.ts"),
      "open-tts/testing": path.resolve(__dirname, "src/test-utils.ts"),
      "open-tts": path.resolve(__dirname, "src/index.ts"),
    },
    coverage: {
      include: ["src/**/*", "ui/**/*", "web/src/**/*"],
    },
  },
});
