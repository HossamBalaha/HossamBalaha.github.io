# Changelog

All notable changes to **the Hossam Balaha online CV** will be documented in
this file.

The format is based on [Keep a Changelog](https://keepachangelog.com), and
this project adheres to
[Semantic Versioning](https://semver.org).

## [1.4.1] - 2026-12-09

### Added

- **Four more themes** (modern): the accessibility menu's color scheme row
  is now a seven-chip theme picker — Auto, Light, and Dark plus the new
  Paper (warm sepia light), Forest (green-tinted light), Midnight
  (deep-navy dark), and Nord (polar-night) palettes. Each chip previews
  its surface and accent colors; the choice persists, feeds the browser
  chrome color (`theme-color`), pairs correctly with high-contrast mode
  (the dark palettes share the inverted block), and the page's ambient
  glow follows the active palette through a tokenized `--mv-glow`. The
  top-bar quick toggle cycles Auto → Light → Dark → Auto, and one click
  from any curated palette returns to Auto.
- **Heartbeat on the Modern App button** (classic): the view-switcher
  button in the classic toolbar now pulses a soft double-beat ring (the
  "lub-dub" rhythm) so first-time visitors notice the modern app is one
  click away. It beats in the brand teal on light and the toolbar blue in
  dark mode, never intercepts the pointer, and stops entirely under
  `prefers-reduced-motion`.

### Fixed

- **Export Center button icons touching their labels** (modern): the
  primary and ghost buttons (Download the file, Customize first, the
  citation and letter tools) are now inline-flex with a fixed 8px gap, so
  the icon never sits flush against the text.
- **URL Directory rendered one item per page in Word** (both views): the
  directory's page break was a `page-break-before` style on its wrapper
  div; Word's HTML engine applies a container div's page break to every
  child block, which put every directory entry on its own page. Both
  exports now emit Word's native break element —
  `<br clear=all style='mso-special-character:line-break;
  page-break-before:always'>` — as a standalone element before the
  directory (and after the table of contents, which previously never broke
  at all because an empty div creates no paragraph in Word). The classic
  sets the break styles as a raw `style` attribute so the CSSOM cannot
  rewrite `page-break-before` into the `break-before: page` alias Word
  does not understand.
- **Double-escaped ampersands in the exported directory** (modern): the
  directory labels and URLs are extracted from the composed document
  HTML, so re-escaping them turned every "&" into a literal "&amp;" in
  the Word file (e.g. "H-Index: 30 … &amp; Citations"). They are now
  emitted at their existing escaping level, and the data-authored
  description paragraphs are decoded before their single escape, fixing
  the one record that showed "CSS &amp; JavaScript".
- **Editorial certificate controls crowded their sentences** (modern):
  on the Editorial & Review page the Open-or-Download file control now
  breaks onto its own line under the recognition sentence instead of
  sitting inline with the text, in a smaller compact variant (a 24px
  file tile, tighter paddings, reduced label sizes) used for the
  appointment certificate lines, the training-certificate cards, and the
  certificate shortcut — including on phones.

## [1.4.0] - 2026-12-08

### Added

- **Editorial & Review tab** (modern): a dedicated page for the reviewing
  and editor record — the scholarly service stats, the two editorial
  appointments with their full certificate texts, the 23 journals served
  (each linked, with publishers), the verification note, and the 11
  editorial and research-ethics training certificates (the Discover
  Oncology editorial series and the CITI Program courses) — plus a live
  analytics section (journals by publisher, publisher mix, training by
  issuer, and cumulative training) like the Projects and Publications
  pages. The Scholarly Service block moved from the Scholar Rankings page,
  which now links to the new tab.
- **Full Codes & Datasets descriptions**: all 35 shared projects now
  carry their official repository About text (fetched from each GitHub
  repository page), and paper-linked projects also cite their companion
  publication venue and date — only 8 of 35 had descriptions before.
  Both views render the same enriched record because they share the data
  file; the modern page maps the new text through the existing rich
  description renderer.
- **Work-experience technology chips** (modern): the eight work roles'
  technology lists, previously flattened into the description text, are
  now a structured `TechTags` field rendered as the classic's tag chips
  again (and as a "Technologies:" line in both exports).

### Fixed

- **Whole-page skeleton, whole-page swap** (modern): the previous busy
  latch could desync from the page — a stuck "skeleton Cite card next to
  a fully rendered page" was reproducible, and a deep-link boot could
  paint the real cite card under a still-loading page. The busy flag is
  now derived (`current route != last mounted route`), so it can never
  latch: page body, cite card, and TOC rail skeleton together on every
  first visit, hold the loading protocol's 300 ms minimum, and swap to
  real content in a single paint (verified frame-by-frame in Chromium:
  no mixed skeleton/real state, no stuck state after repeated or
  hard-load navigations, prefetched routes stay instant).
- **File viewer, service-worker-proof** (modern): the built-in viewer
  now fetches same-origin files as blobs and mounts them through object
  URLs, so a stale service worker's SPA fallback can never render the
  CV app inside the modal again — the iframe's navigation never reaches
  the service worker at all. The fallback denylist also tolerates query
  strings, and the blob fetch doubles as the preflight (a 404 or HTML
  answer shows the clean "not available" state).
- **Redesigned file chips** (modern): the file open/download control is
  redesigned as a file-shaped chip — a colored file-type tile, the action
  label with the real file name and format under it, and a distinct
  labeled Download tail — replacing the previous pill-and-icons cluster
  that read like an ordinary external link.
- **Default Word export parity** (both views): with default options the
  two exported .docx files now carry the same document. The modern
  builder gained the classic's accent bar, tags line, exact closing
  footer ("References and full academic portfolio available upon
  request." + the live-CV link + "Edited on …"), the page-broken URL
  directory (in the classic's bordered div shape), the mso page-margin
  attributes, the h3/h4 and timeline spacing rules, the top-tier venue
  highlights, the BoldActions link-label bolding, the item titles as
  headings, and the two embedded badge images (WES verification badge
  and the Student Champion emblem, base64); it also drops the pronouns
  line exactly like the classic's contact rebuild. The classic view's
  Skills & Tools sidebar is now built from the shared
  `data/Skills.json` (all ten categories, 90 tags) instead of a partial
  static list, so both views — and both exports — list the identical
  skill set. Finally, the classic's export pipeline strips the hidden
  block-action toolbars, HTML comments, and data-label attributes that
  never render in Word but bloat the file: the default exports now weigh
  609 KB (classic) vs 530 KB (modern) with the same sections, order,
  items, images, and styles, and identical printable page structure.

### Verified

- Full pipeline green end-to-end: `scripts/Test.sh` (build both views,
  ESLint zero-warning budget, `tools/CheckData.py`, 154/154
  `scripts/Validate.py` checks, smoke tests).
- Browser-verified with headless Chromium: 16 routes render (including
  the new /editorial tab), the file viewer embeds real PDF bytes via
  blob URLs, the skeleton state machine holds the 300 ms minimum with
  atomic swaps, the enriched project descriptions and tech chips
  render, and both default Word exports download.

## [1.3.1] - 2026-12-08

### Fixed

- **Whole-page skeleton while a tab loads** (modern): the "Cite this
  page" card used to sit fully rendered under the page-body skeleton,
  so a loading tab looked half-finished. The shell now swaps the cite
  card for its own skeleton in the same commit the route's skeleton
  appears (a render-phase busy latch plus a mount-time probe), and the
  real card returns only after the page has actually mounted — verified
  frame-by-frame: zero frames ever show the real cite card above a
  skeleton page.
- **File viewer showed the CV instead of the file** (modern): opening
  or downloading any certificate used to render the whole CV app inside
  the viewer modal. Root cause: the app shell's service worker answered
  iframe navigations with its `navigateFallback` (index.html) because an
  iframe load IS a navigation request, and the certificate files were
  never precached. The workbox config now denies the fallback for every
  asset/vendor/file-extension URL and runtime-caches the certificate
  files network-first; the viewer additionally preflights each file with
  a HEAD request, so a missing or HTML answer shows a clean "not
  available" state instead of the app shell or a server 404 page.
- **Awards page crash** (modern): a file URL containing a literal
  percent (the "Top 2% Scientists" certificate) made
  `decodeURIComponent` throw `URIError` during render, unmounting the
  whole app on navigation to /awards. File names now decode
  defensively (`SafeDecodeName`).
- **Duplicate service-worker manifest entries** (modern): the root
  avatar and favicon were listed twice in the precache manifest (the
  `includeAssets` list duplicated the glob). Also removes the stray
  `assets/certifications/avatar.jpg` phantom of earlier builds — the
  repeated 404s came from a stale service worker whose precache
  manifest still referenced it; the fresh build's manifest contains
  only files that exist, so the requests stop after one update check.

### Changed

- **Redesigned file open/download buttons** (modern): every
  certificate, roster, and ranking file now opens through one
  consistent "file action" cluster — a primary pill with the file-type
  icon and a PDF/IMG format badge, plus quiet icon buttons for a direct
  download (blob-based, keeps the file name) and a new-tab open —
  replacing the old text-only link chips on the Certifications,
  Rankings, and Awards pages and inside every entry card.

## [1.3.0] - 2026-12-08

### Added

- **Route skeletons for tab navigation** (modern): clicking any
  navigation tab now shows the page skeleton immediately while the
  route's code chunk streams in — React Router's navigation transition
  used to suppress Suspense fallbacks, leaving a blank beat. A new page
  registry (`src/Data/PageRegistry.js`) tracks every route's chunk, the
  `RouteShell` wrapper renders the skeleton as ordinary content on a
  route's first visit, and the sidebar and bottom tabs prefetch routes
  on hover/focus/touch so most clicks land instantly.
- **Direct Word download** (modern): the Export Center's "Word CV
  (.docx)" card is redesigned with two distinct actions — "Download the
  file" produces the .docx immediately with the standard layout, and
  "Customize first" opens the live-preview editor. Clicking a download
  button no longer detours through a modal.
- **Full editorial and award detail** (modern): the Scholarly Service
  record now renders the classic's complete Associate Editor
  certificate text ("Certificate of Appreciation (August 2026)…" with
  the "Open or Download" link into the certificate viewer), the ORCID /
  Web of Science review-verification note, and the Top-1000 rankings
  intro paragraph with the profile ID and the View Profile link. The 18
  award entries render their certificate, announcement-letter, and
  press links (certificate files open in the viewer) plus the Student
  Champion emblem image.
- **Avatar lightbox gallery** (modern): the More Avatars thumbnails now
  open the classic's in-page lightbox with prev/next buttons, arrow-key
  navigation, counters, and the original alt-text captions, instead of
  dumping the raw image into a new tab.

### Changed

- **The shared data files carry the classic's full information**: the
  volunteering record gains proper term/constituency badges and the
  missing Delphi Center roster link (its junk strings are cleaned), the
  sci. interests gain their icons and domain categories, the Lab Mates
  mentorship focus line becomes its own field, the All Photos album
  gains its cover image, the four public tutorials gain their topic
  badges (Laravel + Vue.js, Raspberry Pi + MQTT, GPIO + Automation,
  Data Structures), the university course terms are current (Spring
  2026 / Summer 2025), the academy LinkedIn links are disambiguated,
  and the freelance lines are cleaned.
- **Full-field rendering** (modern): project descriptions render their
  inline markup safely (the PyPI link in HMB Helpers, italics, entities)
  through a strict-tag whitelist renderer; certification links use their
  lead-in text as the chip label (e.g., "Credly Badge (NSF I-Corps™
  National Team)") with the classic's `Separated` block layout honored;
  teaching playlists carry their term labels ("Playlist — Spring 2026");
  the publications table shows every DOI link including corrections;
  award and editorial links keep the classic's AriaLabels and
  "Open or Download" display text in their accessible names.
- **Featured publications** (modern): the ranking pool now matches the
  classic exactly (journal articles and conference papers only — book
  chapters never entered it), and the section gains its bottom margin
  before the dataset tabs.
- **Co-author network** (modern): the load button now shows an inline
  spinner while fetching (disabled during the load, restored on
  failure), matching the rest of the app's loading language.

## [1.2.0] - 2026-12-08

### Added

- **Certificate viewer modal** (modern): every certificate in the CV
  opens in an in-app viewer instead of a bare browser tab — PDFs render
  in an embedded document frame, images (JPG/PNG/WEBP) render with zoom
  controls (0.5x–3x plus reset), and the action bar offers Download
  (blob download keeping the file name), Open in new tab, Copy link, and
  Print, with skeleton loading and a graceful fallback for formats that
  cannot embed. The viewer is wired into the Certifications page (all 45
  entries), the Scholarly Service record's certificates of appreciation,
  and every Top-1000 ranking row's certificate (13 entry points).
- **Self-contained certificate assets** (modern): all 53 certificate
  files (PDF/JPG) from the classic view's `assets/certifications/` now
  ship inside the modern app's own `public/` folder, so the app works
  standalone — no more `../` jumps into the classic site.
- **Featured Publications carousel** (modern): the Publications page
  opens with the classic view's curated top five, ranked by live OpenAlex
  citation counts (year-ranked fallback while offline, skeletons while
  loading); every card browses straight to its publication's card with
  the flash-and-center treatment.
- **Search-and-pick highlighting** (modern): picking a result from the
  search page or the command palette now navigates to that exact entry's
  card — switching tabs, clearing filters, and leaving the table view as
  needed — then centers it and plays the same two-second focus flash the
  random paper picker uses. Every searchable corpus entry (publications,
  books, projects, certifications, awards, experience, education, talks,
  and skills) carries a stable anchor id.
- **Prepared For editor option** (modern): the classic export editor's
  last missing control — a dedication line printed bold and accent-
  colored above the candidate's name — is now in the Word options modal
  with live preview, completing the modern editor's option parity.

### Changed

- **Full-field data mapping** (modern): the pages now render every field
  the classic view prints — Codes & Datasets descriptions (35 projects),
  all application detail lines and links (not just the first two/four),
  the freelance record's full lines, Communities membership bullets,
  Volunteering detail lines, Academies detail lines plus their More
  Information links, mentorship outcome bullets (e.g., "Under Review
  Journal Article"), and every teaching-course link with contextual
  labels ("YouTube Playlist", "GitHub Repo") instead of the generic
  "Click to Open".
- **Work Experience section name restored** (modern): the eight earlier
  roles section is titled "Work Experience" again, matching the classic
  view's table of contents.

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
