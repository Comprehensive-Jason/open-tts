import { defineConfig } from "vite";
import path from "path";

const repoRoot = path.resolve(__dirname, "..");

export default defineConfig({
  root: "./src",
  resolve: {
    alias: {
      "open-tts/browser": path.resolve(repoRoot, "src/browser/index.ts"),
      "open-tts/ui": path.resolve(repoRoot, "ui/index.ts"),
      "open-tts": path.resolve(repoRoot, "src/index.ts"),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    fs: {
      allow: [repoRoot],
    },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: "./src/index.html",
    },
  },
});
