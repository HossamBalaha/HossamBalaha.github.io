# Hossam Balaha — Online CV

```{admonition} TL;DR
This repository publishes the online CV of Hossam Magdy Balaha as **two views
over one data layer**: a classic single-page CV (the site root) and a modern
React + Vite app (under `/modern/`). Every list-based section — papers,
conferences, books, projects, certifications, rankings — lives in editable
JSON files under `data/`; GitHub Actions builds and deploys both views to
GitHub Pages on every push. Start with {doc}`getting-started` to run it
locally, then read the {doc}`data-guide` to make your first content edit.
```

```{raw} html
<p style="display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.75rem 0 1.25rem;">
  <a href="https://hossambalaha.github.io/"><img alt="Live site (classic)" src="https://img.shields.io/badge/live_site-classic_view-0f6cbd?logo=github"></a>
  <a href="https://hossambalaha.github.io/modern/"><img alt="Live app (modern)" src="https://img.shields.io/badge/live_app-modern_React-3d5afe?logo=react"></a>
  <a href="https://github.com/HossamBalaha/HossamBalaha.github.io"><img alt="GitHub repo" src="https://img.shields.io/badge/GitHub-HossamBalaha.github.io-181717?logo=github"></a>
  <a href="https://react.dev/"><img alt="React 18" src="https://img.shields.io/badge/React-18-61dafb?logo=react"></a>
  <a href="https://vite.dev/"><img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646cff?logo=vite"></a>
  <a href="https://reactrouter.com/"><img alt="React Router" src="https://img.shields.io/badge/React_Router-6-ca4245?logo=reactrouter"></a>
  <a href="https://python.org/"><img alt="Python build" src="https://img.shields.io/badge/Python-build-3776ab?logo=python"></a>
  <a href="https://cv-website.readthedocs.io/"><img alt="Docs on ReadTheDocs" src="https://img.shields.io/badge/docs-ReadTheDocs-8ca1af?logo=readthedocs"></a>
  <a href="https://www.buymeacoffee.com/hossammbalaha"><img alt="Buy Me A Coffee" src="https://img.shields.io/badge/Buy_Me_A_Coffee-say_thanks-FFDD00?logo=buy-me-a-coffee&logoColor=black"></a>
</p>
```

## What's inside

| Path | What it is |
| --- | --- |
| `data/` | The single source of truth — every list-based CV section as JSON |
| `templates/OldView.html` | The classic view template (with `DATA` markers) |
| `modern/` | The modern React + Vite app (tabbed pages, dark mode, search) |
| `assets/` | The classic view's CSS, JS, images, and certificate PDFs |
| `scripts/` | `Build.py`, `Renderers.py`, `Serve.py`, `Validate.py`, `Test.sh` |
| `tools/` | `CheckData.py` — the data quality linter |
| `.github/` | Workflows, funding, issue templates, and repo checks |
| `docs/` | This documentation (Sphinx + Furo, hosted on ReadTheDocs) |

## The two views

- **Classic view** — the original single-page CV design, served at the site
  root (`index.html`). Kept as-is by design, with content injected from the
  data files and a redesigned table-of-contents rail.
- **Modern app** — a React 18 + Vite 6 single-page app served at `/modern/`
  with hash routing (`/#/publications`): a sidebar of tabbed pages
  (Overview, Publications, Skills & Tools, Projects, Rankings, Export
  Center, …), a fuzzy-search command palette, the full accessibility menu,
  the customizable Word/BibTeX/RIS/CSV/JSON exports, live GitHub project
  badges, a recharts analytics dashboard, a QR share menu, an offline PWA
  service worker, and build-time crawlable SEO (JSON-LD + a prerendered
  snapshot). See {doc}`views` for a tour.

Both views link to each other from their navigation bars, and both are built
from the same `data/` JSON files, so a single edit updates everywhere.

```{toctree}
:hidden:
:maxdepth: 2

getting-started
data-guide
views
featured-projects
deployment
```
