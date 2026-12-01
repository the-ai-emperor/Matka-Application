import { config } from "@repo/eslint-config/base";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...config,
  {
    files: ["src/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@repo/database", "@repo/database/*"],
              message:
                "Use relative imports inside packages/database/src so Drizzle Kit resolves modules without workspace aliases.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["scripts/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../src/server",
                "../src/server/*",
                "@repo/database/server",
              ],
              message:
                "Database scripts must use scripts/connection.ts instead of src/server.",
            },
          ],
        },
      ],
    },
  },
];

