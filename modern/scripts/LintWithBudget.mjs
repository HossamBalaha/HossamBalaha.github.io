// Lint with the repository's warning budget.
//
// Mirrors the repository's .lint-warning-budget contract: ESLint runs with
// --max-warnings set to the number on the last non-comment line of
// ../.lint-warning-budget. Errors always fail; warnings fail only when the
// total exceeds the budget — which means zero NEW warnings are allowed.
import { spawnSync } from "node:child_process";

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Resolve the app root (this script lives in modern/scripts/).
const appDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const budgetPath = path.resolve(appDir, "../.lint-warning-budget");

// Read the budget: the last non-comment, non-empty line must be a number.
const budgetLines = readFileSync(budgetPath, "utf8")
  .split("\n")
  .filter((line) => line.trim() !== "" && !line.trim().startsWith("#"));
const budget = Number.parseInt(budgetLines[budgetLines.length - 1], 10);
if (Number.isNaN(budget)) {
  console.error("Invalid .lint-warning-budget: last non-comment line is not a number.");
  process.exit(1);
}

// Run ESLint with the budget as the warning ceiling.
const result = spawnSync(
  "npx",
  ["eslint", "src", "--max-warnings", String(budget)],
  { stdio: "inherit", cwd: appDir },
);
process.exit(result.status ?? 1);
