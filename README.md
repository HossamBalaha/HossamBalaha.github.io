# Hossam Balaha — Online CV

<p style="display: flex; flex-wrap: wrap; gap: 0.35rem; align-items: center;">
  <a href="https://hossambalaha.github.io/"><img alt="Live site (classic)" src="https://img.shields.io/badge/live_site-classic_view-0f6cbd?logo=github"></a>
  <a href="https://hossambalaha.github.io/modern/"><img alt="Live app (modern)" src="https://img.shields.io/badge/live_app-modern_React-3d5afe?logo=react"></a>
  <a href="https://github.com/HossamBalaha/HossamBalaha.github.io/actions/workflows/Deploy.yml"><img alt="Build and deploy" src="https://img.shields.io/badge/deploy-GitHub_Actions-2088ff?logo=githubactions&logoColor=white"></a>
  <a href="https://react.dev/"><img alt="React 18" src="https://img.shields.io/badge/React-18-61dafb?logo=react"></a>
  <a href="https://vite.dev/"><img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646cff?logo=vite"></a>
  <a href="https://reactrouter.com/"><img alt="React Router" src="https://img.shields.io/badge/React_Router-6-ca4245?logo=reactrouter"></a>
  <a href="https://python.org/"><img alt="Python build" src="https://img.shields.io/badge/Python-build-3776ab?logo=python"></a>
  <a href="https://cv-website.readthedocs.io/"><img alt="Docs on ReadTheDocs" src="https://img.shields.io/badge/docs-ReadTheDocs-8ca1af?logo=readthedocs"></a>
  <a href="LICENSE"><img alt="License: CC BY-NC 4.0" src="https://img.shields.io/badge/License-CC_BY--NC_4.0-blue?logo=creative-commons"></a>
  <a href="https://www.buymeacoffee.com/hossammbalaha"><img alt="Buy Me A Coffee" src="https://img.shields.io/badge/Buy_Me_A_Coffee-say_thanks-FFDD00?logo=buy-me-a-coffee&logoColor=black"></a>
</p>

The online CV of **Hossam Magdy Balaha** — two views over one data layer:

- **Classic view** ([hossambalaha.github.io](https://hossambalaha.github.io/)) — the original
  single-page CV, with content injected from JSON data files, a redesigned
  table-of-contents rail, the full feature set (search, accessibility
  menu, exports, offline service worker), and a fully mobile-responsive
  layout (stacked table cards, no overlapping chrome, responsive hero
  typography).
- **Modern app** ([hossambalaha.github.io/modern/](https://hossambalaha.github.io/modern/)) —
  a genuine remodel as a **React 18 + Vite 6** single-page application:
  tabbed pages (Overview, Biography, Skills & Tools, Publications, Talks,
  Books, Projects, Scholar Rankings, Editorial & Review, Research Analytics,
  Certifications, Awards, Experience & Education, Contact, Export Center), a fuzzy-search **command palette**
  (`Ctrl+K`), the full **accessibility menu** (dark mode, high
  contrast, text size, dyslexia
  font, reading guide, read-aloud), the **export suite** (customizable
  Word .docx with the classic view's complete option surface, sections,
  and live preview — its default document matches the classic view's
  default export section for section — plus BibTeX, RIS, CSV, JSON
  Resume, and the cover-letter generator), an in-app **certificate viewer** (PDF/image
  with download, zoom, copy-link, and print — same-origin files are
  embedded through blob URLs so a stale service worker can never show
  the app in place of the file), a live **Featured
  Publications** carousel ranked by OpenAlex citations, and **search-and-pick highlighting** (picked results flash their
  card on
  the destination page), live GitHub project badges, a recharts analytics
  dashboard (23 research charts including Paretto, Lorenz/Gini, radar, and
  treemap views plus per-page analytics sections), a five-language
  interface (English, Arabic, French, Spanish, German), QR sharing, an
  offline **PWA** service worker, and **search-engine-ready SEO**
  (JSON-LD structured data, per-route meta, and a build-time crawlable
  content snapshot). Whole-page skeleton loading keeps every tab switch
  consistent: the page body, the "Cite this page" card, and the section
  rail load and reveal as one.

Both views are built from the **same `data/*.json` files** — edit the JSON,
and GitHub Actions rebuilds and deploys both. Nothing in the HTML ever needs
to be touched for list-based content.

## Quick start

```console
$ bash scripts/Test.sh    # build → lint → validate → smoke-test (both views)
```

Then preview locally:

```console
$ python3 scripts/Serve.py --port 8000     # http://127.0.0.1:8000/ and /modern/
```

## Editing the CV

| I want to change...                             | Edit                                                                       |
|-------------------------------------------------|----------------------------------------------------------------------------|
| A paper / conference paper / book chapter       | `data/Papers.json`, `data/ConferencePapers.json`, `data/BookChapters.json` |
| A conference talk                               | `data/ConferenceTalks.json`                                                |
| A book                                          | `data/Books.json`                                                          |
| A project or dataset                            | `data/Projects.json`                                                       |
| A certification                                 | `data/Certifications.json`, `data/CareerCertifications.json`               |
| A skill or tool category (both views)           | `data/Skills.json` — the classic sidebar renders from it too               |
| Citation / H-index / i10 numbers                | `data/ScholarStats.json` (updates every occurrence via build tokens)       |
| Bio, experience, education, awards (modern app) | `data/Profile.json`                                                        |
| Non-list sections (classic view)                | `templates/OldView.html` directly                                          |

The full recipes live in the
[documentation](https://cv-website.readthedocs.io/) — see the
[data guide](https://cv-website.readthedocs.io/en/latest/data-guide/) for
copy-paste entry templates.

## Repository layout

```
data/            The single source of truth (every list-based CV section)
templates/       The classic view template (with DATA markers)
modern/          The modern React + Vite app (tabbed pages)
assets/          Classic view assets (CSS, JS, images, certificate PDFs)
scripts/         Build.py, Renderers.py, Serve.py, Validate.py, Test.sh
tools/           CheckData.py — the data quality linter
docs/            Sphinx + Furo documentation (ReadTheDocs)
.github/         Workflows, funding, issue templates, repo checks
dist/            Generated build output (never committed)
```

## Quality gates

- `bash scripts/Test.sh` — the full local pipeline (used by CI too).
- `python3 tools/CheckData.py` — per-entry data contracts.
- `python3 scripts/Validate.py` — 143+ checks over the built site.
- `npm --prefix modern run lint` — ESLint with the
  [`.lint-warning-budget`](.lint-warning-budget) ratchet (zero new warnings).
- `python3 .github/scripts/check_repo.py` — the governance surface check.

## Deployment

Push to `main` → [`.github/workflows/Deploy.yml`](.github/workflows/Deploy.yml)
builds both views, validates everything, and deploys `dist/` to GitHub Pages.
Set **Settings → Pages → Source: GitHub Actions** once. The docs build
themselves on ReadTheDocs from [`.readthedocs.yaml`](.readthedocs.yaml).

## Support the project

Both views are free (CC BY-NC 4.0). If they helped you, you can
[say thanks](https://www.buymeacoffee.com/hossammbalaha) — entirely optional.
