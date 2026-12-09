import js from "@eslint/js"
import nextPlugin from "@next/eslint-plugin-next"
import { defineConfig } from "eslint/config"
import prettier from "eslint-config-prettier"
// The eslint-community fork: eslint-plugin-jsx-a11y does not support ESLint 10.
import jsxA11y from "eslint-plugin-jsx-a11y-x"
import reactHooks from "eslint-plugin-react-hooks"
import tseslint from "typescript-eslint"

/** Every folder that holds React code. */
const reactFiles = [
  "app/**",
  "src/_app/**",
  "src/_pages/**",
  "src/entities/**",
  "src/shared/ui/**",
]

export default defineConfig(
  {
    ignores: [
      "node_modules",
      "data",
      ".next",
      "next-env.d.ts",
      "playwright-report",
      "test-results",
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // A leading underscore marks a parameter as deliberately unused.
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: reactFiles,
    extends: [
      nextPlugin.configs["core-web-vitals"],
      reactHooks.configs.flat.recommended,
      jsxA11y.configs.recommended,
    ],
    rules: {
      // A region that scrolls sideways must take focus so a keyboard can scroll it.
      "jsx-a11y-x/no-noninteractive-tabindex": [
        "error",
        { roles: ["tabpanel", "region"] },
      ],
    },
  },
  { files: ["**/*.js"], extends: [tseslint.configs.disableTypeChecked] },
  prettier,
)
