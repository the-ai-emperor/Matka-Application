import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Reuse the esbuild binary already installed via tsx so pnpm-lock.yaml stays unchanged.
const tsxRequire = createRequire(require.resolve("tsx/package.json"));
const esbuild = tsxRequire("esbuild");

await esbuild.build({
  entryPoints: [path.join(__dirname, "src/index.ts")],
  outfile: path.join(__dirname, "dist/index.mjs"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  conditions: ["react-server"],
  tsconfig: path.join(__dirname, "tsconfig.json"),
  external: ["pg-native"],
  sourcemap: true,
  logLevel: "info",
  banner: {
    js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
  },
});

