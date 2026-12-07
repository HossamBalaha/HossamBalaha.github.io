# Changelog

All notable changes to **the Hossam Balaha online CV** will be documented in
this file.

The format is based on [Keep a Changelog](https://keepachangelog.com), and
this project adheres to
[Semantic Versioning](https://semver.org).

## [1.0.0] - 2026-12-06

### Added

- **The modern React app** (`modern/`): a genuine remodeling of the CV as a
  React 18 + Vite 6 single-page application served at `/modern/` — tabbed
  pages (Overview, Biography, Publications, Talks & Conferences, Books,
  Projects, Scholar Rankings, Certifications, Awards, Experience & Education,
  Contact), a fixed sidebar on desktop with grouped navigation and live
  entry counts, a mobile drawer plus a bottom tab bar, a persisted dark
  mode that respects the system preference, a global search with grouped
  results, and per-page keyword/year filters. Hash routing keeps deep links
  working on GitHub Pages with no 404 fallback.
- **The data layer** (`data/*.json`): every list-based CV section — journal
  papers, conference papers, book chapters, books, talks, projects,
  certifications, career exams, the Top-1000 rankings, the Google Scholar
  statistics, and the profile (bio, experience, education, awards, socials)
  — now lives in editable JSON files that feed both views.
- **The classic-view build** (`scripts/Build.py` + `scripts/Renderers.py`):
  fills `templates/OldView.html` from the data files through `DATA` markers
  and `{{Scholar:*}}` tokens, regenerates the sitemap, and patches the
  service worker (a per-build cache stamp and an auto-discovered certificate
  precache list).
- **The redesigned table-of-contents rail** (both views): numbered icon
  chips, a gradient active pill with glow, flyout tooltips with item counts,
  labels and count chips when expanded, and a scroll-progress strip; on
  phones it no longer overlaps body text and opens as a drawer.
- **The local test suite**: `bash scripts/Test.sh` (build → lint → validate →
  smoke-test), `python3 scripts/Serve.py --watch` (live-rebuild preview),
  `python3 scripts/Validate.py` (143+ build checks), and
  `python3 tools/CheckData.py` (per-entry data contracts).
- **The deployment pipeline** (`.github/workflows/Deploy.yml`): builds and
  validates both views on every push to `main` and deploys `dist/` to
  GitHub Pages; pull requests run the same quality gate without deploying.
- **The documentation** (`docs/`): Sphinx + Furo + MyST pages (getting
  started, the data guide, the two views, featured projects, deployment)
  wired to ReadTheDocs through `.readthedocs.yaml`.
- **The governance surface**: README with badges, CONTRIBUTING,
  CODE_OF_CONDUCT, SECURITY, UPDATES, DISCLAIMER, IP_NOTICE, ATTRIBUTION,
  CITATION.cff, the CC BY-NC 4.0 LICENSE, `.env.example`,
  `.lint-warning-budget`, FUNDING.yml (Buy Me A Coffee), Dependabot
  (npm + GitHub Actions), and the issue templates (content corrections and
  build bugs).

### Changed

- **The Google Scholar statistics** now read 3,000+ citations, H-Index 30,
  and i10-Index 65, token-driven from `data/ScholarStats.json` so every
  occurrence (header, biographies, meta descriptions, the modern app's
  Overview) updates from one edit.

### Fixed

- **High-contrast + dark mode combined**: the previously unreadable
  dark-blue-on-dark-card state now renders a true dark high-contrast scheme
  (black page and cards, white text, yellow links), including publication
  tables, ranking tables, search inputs, pagination, and secondary labels.
- **The dead keyboard shortcuts** (H for high contrast, D for dark mode, G
  for the dyslexia font) now target the real accessibility toggle IDs.
- **Two pre-existing broken certificate links** (the Google/Kaggle intensive
  images, 404 on the live site too) were replaced with plain course labels.

### Removed

- **The retired `pytorch-vit-xai-pipeline` project** was replaced by the
  *Advanced Vision Architecture Classification and Analysis Pipeline*.
