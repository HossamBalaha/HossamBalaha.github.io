# Changelog

All notable changes to **the Hossam Balaha online CV** will be documented in
this file.

The format is based on [Keep a Changelog](https://keepachangelog.com), and
this project adheres to
[Semantic Versioning](https://semver.org).

## [1.1.1] - 2026-12-08

### Added

- **Skills & Tools Analytics** (modern): the toolbox page now closes with a
  per-page analytics section — five stat cards (total tools, categories,
  tools with CV evidence, largest category, top-tool mentions) plus three
  live-computed charts (tools per category, the most-used tools across the
  CV's own projects/publications/applications/courses, and the
  evidence-backed coverage donut) — placed at the page end, right before the
  global cite-this-page widget, exactly like the other pages' analytics.
- **Auto zoom and scale for the "Where It Is Published" map** (modern):
  the map's viewBox now auto-zooms onto the plotted publisher cities (bounding box + padding, world aspect preserved)
  and the dots, labels,
  and spacing are authored in on-screen pixels scaled to the measured card
  width — so the map always fills the card instead of shrinking into a
  corner of an empty world map or overflowing into a horizontal scroll
  strip. City labels carry a surface-colored halo, edge-clamp inside the
  zoomed box, and settle into collision-free bands (below / above /
  higher) so the dense European cluster stays readable.

### Changed

- **Skills & Tools tags render bare**: the per-skill usage meters and the
  little mention counts ("2", "4", …) are gone from the tag grid — the
  usage numbers now live in the closing analytics charts instead of
  mini-scales under every tool.

### Fixed

- **`/modern/#/biography` blank page**: the page crashed on load (`LongBiography.map is not a function`) after the data
  layer joined the
  biography paragraph arrays into single text blocks. Both the page and
  the Word export now split the block back into its seven paragraphs —
  which also makes the exported Long Biography match the classic's
  paragraph-for-paragraph structure (verified: 7 `<p>` in both, identical
  text after `{{Scholar:Updated}}` resolution).
- **Co-Author Network figures**: the network reported "Built from 6 DOI
  lookups … 34 lookups failed and were skipped" because it fired one
  request per DOI and Crossref rate-limited it into the ground. The load
  now dedupes the DOI set and asks Crossref in batched filter queries (~40 DOIs per request, serialized with a pause and
  one retry each), so
  the network builds from the full record — verified in-browser: "Built
  from 113 DOI lookups. Node size = shared papers." with ten nodes and
  zero failures.
- **Word export modal spacing**: the flag grid ("Ultra-Tight Layout" and
  its neighbors) now sits 12px clear of the accent-color row above it (it used to be glued to it on the Layout & Theme
  tab).
- **Classic mobile polish**: the "More Photos" link under the avatar is
  now a readable 12.5px on-contrast link (it was a 0.65rem sliver), the
  hero name wraps balanced across word boundaries, the smaller headline
  lines have a readable floor and tighter line stack, contact rows keep
  their icons aligned with the first line while wrapping cleanly (the
  "(Primary)" marker wraps as one unit), the search field's placeholder
  fits phone widths, and the page tail reserves extra room for the
  floating TOC / FAB clusters (128px).

## [1.1.0] - 2026-12-08

### Added

- **Advanced Research Analytics** (`modern/src/Components/AdvancedCharts.jsx`):
  fifteen new scientometric charts on the Analytics page — publication
  seasonality, output-type mix by year, cumulative output by type, the
  rolling 3-year average, annual output versus the career average, a Paretto
  analysis of venues, a Lorenz curve with the Gini coefficient, a keyword
  treemap, a research-effort radar, the topic-percentile ladder, impact
  versus world rank, the publisher mix by DOI prefix, venue loyalty, a
  year-by-month publication heatmap, and growth/impact metric cards (active years, average per year, best year, 3-year
  CAGR, H-index/i10).
- **Per-page analytics sections** (`modern/src/Components/PageAnalytics.jsx`):
  Projects, Certifications, Awards, and Experience & Education each end
  with a stats strip plus live-computed charts (category mixes, issuer
  breakdowns, timelines, mentorship status, freelance trends, GitHub live
  stars) placed right before the cite-this-page widget.
- **The comprehensive Word export guide** (modern export modal): the Guide
  tab now mirrors the classic view's full guide — all 77 options detailed
  across the four option groups plus the Sections and Real Word Preview
  sections, translated into all four interface languages.
- **The random-paper browse-and-focus flow**: the floating quick action and
  the Export Center's random-paper explorer now deep-link to the picked
  publication's card, switch to the owning tab, scroll it to the center,
  and flash it for about two seconds before settling.
- **A body-scroll lock** (`modern/src/Hooks/UseScrollLock.js`): every
  overlay — the Word export modal, the command palette, the syllabus and
  Calendly modals, the image lightbox, and the shortcuts overlay — freezes
  the background page while open and restores the exact scroll position on
  close; wheel and touch gestures no longer chain to the page behind.
- **~480 new dictionary entries** (`modern/src/Data/LanguageIndex.js`) in
  Arabic, French, Spanish, and German: the complete Word export option
  surface (labels, tips, select values, section catalog), the guide, the
  new analytics titles and notes, the command-palette group labels, the
  theme-toggle titles, and the app's toast messages.

### Changed

- **The modern Word export now mirrors the classic export completely**: the
  32-section catalog renders every section from the shared data files (previously 16 sections were marked "no shared
  data"), uses the classic's
  exact section order, labels, and default checked state, and matches the
  classic's default flag set (justified text, first-author highlighting,
  and the flattened skills grid default to on).
- **Career examinations render fully in the modern app**: the Certifications
  page now shows each career exam's date, score, and hours (previously
  silently dropped) and honors per-entry links, matching the classic view's
  renderer.
- **The classic view is fully mobile responsive**: the rankings and
  publication tables reflow into stacked label/value cards on phones, the
  fixed TOC rail no longer overlaps content between 576px and 1199.98px (the expanded rail only auto-opens once it fits,
  at 1620px and up), the
  hero typography shrinks on phones, the fixed toolbar no longer covers the
  portrait at the top of the page, and the page end clears the floating
  buttons.
- **The On-this-page rail** (modern app) reserves its fixed column from
  1280px up so no card or chart renders beneath it.

### Fixed

- **Chart PNG downloads** exported the download button's icon instead of the
  chart in the classic research charts panel — the SVG selector now scopes
  to the chart body.
- **Modal background scrolling**: scrolling inside the Word export modal (and every other overlay) no longer scrolls the
  page behind it.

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
  `.lint-warning-budget`, FUNDING.yml (Buy Me A Coffee), Dependabot (npm + GitHub Actions), and the issue templates
  (content corrections and
  build bugs).

### Changed

- **The Google Scholar statistics** now read 3,000+ citations, H-Index 30,
  and i10-Index 65, token-driven from `data/ScholarStats.json` so every
  occurrence (header, biographies, meta descriptions, the modern app's
  Overview) updates from one edit.

### Fixed

- **High-contrast + dark mode combined**: the previously unreadable
  dark-blue-on-dark-card state now renders a true dark high-contrast scheme (black page and cards, white text, yellow
  links), including publication
  tables, ranking tables, search inputs, pagination, and secondary labels.
- **The dead keyboard shortcuts** (H for high contrast, D for dark mode, G
  for the dyslexia font) now target the real accessibility toggle IDs.
- **Two pre-existing broken certificate links** (the Google/Kaggle intensive
  images, 404 on the live site too) were replaced with plain course labels.

### Removed

- **The retired `pytorch-vit-xai-pipeline` project** was replaced by the *Advanced Vision Architecture Classification
  and Analysis Pipeline*.
