# Contributing to the Online CV

Thanks for helping improve the CV — most contributions are a small JSON edit
away. This guide covers the three common paths.

## Content corrections (the common case)

The CV is data-driven: every list-based section lives in `data/*.json`.

1. Open the data file for the section (see the
   [data guide](docs/data-guide.md) for the file map and copy-paste entry
   templates).
2. Make the edit (add an entry at the top for newest-first lists).
3. Drop any new certificate PDF into `assets/certifications/` (the build
   auto-discovers it for the offline precache).
4. Run the local checks:

   ```console
   $ bash scripts/Test.sh
   $ python3 tools/CheckData.py
   ```

5. Open a pull request — CI runs the same checks, and a red check blocks
   the deploy.

## Code contributions (the React app or the classic build)

- The modern app lives in `modern/` (React 18 + Vite 6). Use
  `npm --prefix modern run dev` for the hot-reload dev server.
- The classic build is plain Python (standard library only) in `scripts/`.
- Follow the repository's coding standards: `camelCase` for variables,
  `PascalCase` for functions, classes, files, and dictionary/JSON keys;
  double-quoted strings; a comment above every logical block, each ending
  with a period.
- Lint must stay within the [`.lint-warning-budget`](.lint-warning-budget)
  ratchet: zero new warnings, and the budget may only move down.

## What to expect

- Every PR runs the full quality gate: lint with budget, both builds,
  `scripts/Validate.py` (143+ checks), `tools/CheckData.py`, and
  `.github/scripts/check_repo.py`.
- Content changes to non-list sections of the classic view (biography,
  experience narratives, photo galleries) are edited directly in
  `templates/OldView.html` — never inside `<!-- DATA:… -->` marker blocks
  (those are build-managed).
- The `data/ScholarRankings.json` snapshot is deliberately dated (the
  Scholarly Index edition); only update it with a matching new edition.

## Reporting problems

- A wrong CV fact → open a **content correction** issue (it has a template).
- A broken build, view, or deploy → open a **bug** issue with the
  `Test.sh` output pasted.
