import pluginReactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import { config as baseConfig } from "./base.js";

/**
 * A custom ESLint configuration for libraries that use React.
 *
 * @type {import("eslint").Linter.Config[]} */
export const config = [
  ...baseConfig,
  {
    languageOptions: {
      globals: {
        ...globals.serviceworker,
        ...globals.browser,
      },
    },
  },
  pluginReactHooks.configs.flat.recommended,
  {
    files: [
      "**/components/**/*.{ts,tsx}",
      "**/hooks/**/*.{ts,tsx}",
      "**/stores/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@repo/*/server",
                "@repo/*/server/*",
                "**/server",
                "**/server/*",
                "*.server",
                "*.server.*",
              ],
              message:
                "Client modules (components, hooks, stores) must not import server-only code.",
            },
          ],
        },
      ],
    },
  },
];
