// ESLint flat configuration for the modern CV app.
//
// A minimal, standard React toolchain setup: the core ESLint recommended
// rules plus the React Hooks and React Refresh plugins, scoped to source
// files. Warnings are budgeted by ../.lint-warning-budget through the
// "lint" npm script — the budget may only move DOWN.
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";

// Export the flat configuration array.
export default [
  // Never lint build output or dependencies.
  { ignores: ["dist", "node_modules"] },
  {
    // Lint the app source only.
    files: ["src/**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      // The classic ruleset (rules-of-hooks + exhaustive-deps): the v7
      // "latest" preset adds the React Compiler's architectural checks,
      // which flag this app's intentional DOM-level effects; keep the
      // behavior the codebase was written and verified against.
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react-refresh/only-export-components": "warn",
      // Components and hooks are imported in PascalCase by convention.
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z]" }],
    },
  },
];
