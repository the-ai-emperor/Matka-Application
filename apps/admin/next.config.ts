import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const repoRoot = path.resolve(__dirname, "../..");
const nodeEnv = process.env.NODE_ENV ?? "development";

for (const dir of [__dirname, repoRoot]) {
  for (const file of [
    `.env.${nodeEnv}.local`,
    ".env.local",
    `.env.${nodeEnv}`,
    ".env",
  ]) {
    const envPath = path.join(dir, file);
    if (fs.existsSync(envPath)) {
      process.loadEnvFile(envPath);
    }
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  outputFileTracingRoot: repoRoot,
  poweredByHeader: false,
  reactCompiler: true,
  devIndicators: {
    position: "bottom-right",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
