import esbuild from "esbuild";
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";

const pkg = JSON.parse(readFileSync("./package.json", "utf8"));
const external = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
  "react/jsx-runtime",
];

rmSync("./dist", { recursive: true, force: true });

await esbuild.build({
  entryPoints: {
    index: "src/index.ts",
    browser: "src/browser/index.ts",
    ui: "ui/index.ts",
    testing: "src/test-utils.ts",
  },
  outdir: "dist",
  bundle: true,
  splitting: true,
  format: "esm",
  target: "es2018",
  jsx: "automatic",
  external,
  sourcemap: false,
  treeShaking: true,
});

execFileSync("pnpm", ["exec", "tsc", "-p", "tsconfig.build.json"], {
  stdio: "inherit",
});
