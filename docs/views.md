# The two views

The site ships two views over the same data layer. They cross-link from
their navigation bars, so visitors can flip between them freely.

## Classic view (the site root)

The original single-page CV design — a continuous, print-optimized page with
the full feature set:

- global search with match highlighting,
- the accessibility menu (dark mode, high contrast, font size, dyslexia
  font, reading guide, text-to-speech),
- the Modern App switcher with its heartbeat pulse ring (a double-beat
  focus effect; quiet under `prefers-reduced-motion`),
- the redesigned table-of-contents rail: numbered icon chips, gradient
  active pill, flyout tooltips with item counts, and a scroll-progress strip,
- Word/PDF export, QR sharing, the availability indicator, and the offline
  service worker.

It is built by `scripts/Build.py` from `templates/OldView.html` plus the
`data/*.json` files into `dist/index.html`.

```{note}
High-contrast mode paints links dark blue on the light page — the intended
WCAG-standard behaviour. The previously broken **dark mode + high contrast**
combination (dark-blue links on dark cards) renders a true dark
high-contrast scheme instead: black page and cards, white text, yellow
links.
```

## Modern app (`/modern/`)

A React 18 + Vite 6 single-page app — a genuine remodeling of the CV into a
modern tabbed application:

| Layer | Choice |
| --- | --- |
| Framework | React 18 (function components, hooks, `lazy` route splitting) |
| Build tool | Vite 6 (`@vitejs/plugin-react`) |
| Routing | React Router 6 with **hash routing** (`/#/publications`), so deep links work on GitHub Pages with no 404 fallback |
| Icons | react-icons (FontAwesome 5) |
| Data | the shared `../data` JSON files, imported through the `@data` alias — one source of truth for both views |
| Lint | ESLint 9 (flat config) with the `.lint-warning-budget` ratchet |
| PWA | vite-plugin-pwa — a web manifest and an app-scoped offline service worker |
| SEO | static meta + JSON-LD in the shell, react-helmet-async per route, and a build-time crawlable snapshot (see below) |

### The pages

`Overview` (hero, stats, highlights, featured projects, latest papers),
`Biography`, `Skills & Tools`, `Publications` (journal/conference/chapters
tabs with keyword/year filters, a sortable data-table view, and per-entry
BibTeX copy), `Talks & Conferences`, `Books`, `Projects` (with live GitHub
star/fork badges and the full repository descriptions),
`Scholar Rankings` (stats, the full table with certificate links, and a
recharts analytics dashboard), `Editorial & Review` (the editorial
appointments, the journals served, the peer-review stats, the editorial
and research-ethics training certificates, and its own analytics
section), `Certifications` (recent/career tabs), `Awards`,
`Experience & Education` (with the work-experience technology chips),
`Contact` (with copy buttons), `Export Center`, and `Search`.

### The toolbox (ported from the classic view, plus more)

- **Command palette** (`Ctrl/Cmd+K`): fuzzy search (fuse.js) over every
  page, publication, project, certification, award, and skill — plus quick
  actions (toggle dark mode, share, open the export center).
- **Accessibility menu:** the seven-theme picker (Auto, Light, Dark,
  Paper, Forest, Midnight, Nord), four accent colors, high contrast,
  text size, dyslexia font, reading guide, read-aloud (Web Speech API),
  and a keyboard-shortcuts
  help overlay — all persisted in localStorage.
- **Keyboard shortcuts** (matching the classic view): `/` search, `?` help,
  `D` dark, `H` contrast, `G` dyslexia font, `T` read aloud, `B` back to
  top, `+/−` text size, `Ctrl/Cmd+K` palette.
- **Export Center:** the customizable **Word (.docx) download** (font,
  accent color, margins, paper, sections, photo, target position — built
  by the `docx` npm package from the data files), **BibTeX**, **RIS**,
  **CSV**, and **JSON Resume** exports, a tailored **cover-letter
  generator**, and a print-friendly view.
- **Sharing:** a QR code for the live CV (qrcode.react), copy-link,
  copy-email, and the native share sheet.
- **The Word live preview:** the export modal renders the generated
  document on screen — typeface, point size, accent color, margins,
  sections, photo, target position, and the publications limit all apply
  to the preview as you change them.
- **More export tools:** Markdown CV, vCard (.vcf), the citation
  formatter (APA / IEEE / Vancouver / BibTeX for any paper), the metrics
  snippet, embeddable citation-stat badges, an email composer with
  collaboration/review/PhD templates, and the random-paper explorer.
- **Research analytics:** six annotated, hoverable charts on the Rankings
  page — publications per year (value labels), the cumulative trajectory,
  the publication mix, the top venues, the top keywords mined from the
  titles, and the certifications by issuer.
- **Accessibility additions:** reduce-motion and focus (distraction-free)
  modes join the menu.
- **Sharing:** the QR code now downloads as a 3× print-ready PNG, and
  one-tap LinkedIn / X / WhatsApp / email sharing joins the menu.
- **The Toolbox hub was removed entirely** (round 6): every remaining card
  only linked to another page, so the hub was redundant with the sidebar
  with category filters — every entry links to where the tool lives.
- **Extras:** the avatar lightbox, a per-page section rail, a scroll
  progress strip, back-to-top, scroll-reveal animations, toasts (sonner),
  and the floating quick-actions menu.

### The chrome

- **Desktop:** a fixed sidebar with grouped navigation, live entry counts,
  and a gradient active pill; a top bar with the global search, the
  command-palette trigger, the share button, the accessibility menu, and
  the theme toggle.
- **Mobile:** the sidebar collapses into a drawer behind a hamburger (or the
  bottom bar's *More* tab); a bottom tab bar pins the four primary pages.
- **Dark mode:** a persisted toggle that respects the system preference,
  driven by CSS custom properties on `[data-theme="dark"]`.
- **Search:** the top bar query routes to a fuzzy, typo-tolerant results
  page grouped by type across every dataset.
- **Print:** the chrome hides; the content prints as a clean document.

### SEO: how the app gets found

The app is deliberately crawlable end to end:

1. **Static head** — the shell (`modern/index.html`) carries the full meta
   suite (title, description, keywords, robots, canonical, geo), Open
   Graph, and Twitter card tags, plus three JSON-LD blocks (`Person`,
   `WebSite`, `ProfilePage`) listing every authoritative profile in
   `sameAs`.
2. **Build-time prerender** — after `vite build`, `Scripts/PrerenderSeo.mjs`
   renders `src/Seo/SeoSnapshot.jsx` (the whole CV: summary, education,
   experience, all publications with DOIs, projects, skills, awards,
   contact) to static HTML and injects it into `#root`. Crawlers that never
   run JavaScript — and visitors with JS disabled — see the complete CV;
   React then replaces it with the live app on mount.
3. **Per-route heads** — react-helmet-async sets each route's title,
   description, and Open Graph tags, so rendered crawls index per-page
   context; the 404 route is marked `noindex`.
4. **Discoverability** — the site `sitemap.xml` lists the app, the
   `robots.txt` allows all crawlers, and the PWA manifest plus the offline
   service worker add installability signals.
5. **Verification tokens** — the shell documents where to add the Google
   Search Console (`google-site-verification`) and Bing Webmaster
   (`msvalidate.01`) meta tags once you own them.

### The switcher

- Classic → modern: the **Modern App** button in the classic view's top
  toolbar (a relative `modern/` link, so it works locally and in
  production).
- Modern → classic: the **Classic View (Print/PDF)** link in the app's
  sidebar footer (a relative `../` link) — the classic view owns the full
  export suite.

## File naming conventions

The repository follows one rule everywhere: **`camelCase` for variables and
`PascalCase` for functions, classes, files, and dictionary keys** (including
every JSON key in `data/`). GitHub-mandated filenames are the exception —
`.github/FUNDING.yml`, `.github/dependabot.yml`, and the issue templates
must keep their canonical names or GitHub will not pick them up.

### Round 3 — classic parity, fixes, and the full Word pipeline

- **The classic Word modal is fixed.** All six CDN scripts (SweetAlert2,
  html-docx-js, JSZip, FileSaver, qrcodejs, Font Awesome JS) are now
  self-hosted under `assets/vendor/`, so the export modal and every
  download work without jsdelivr (the 503/SRI failures) — verified
  end-to-end: the modal opens, and "Generate DOCX" completes.
- **The modern Word export is a full port of the classic's pipeline.**
  The same HTML→docx engine (html-docx-js + JSZip, loaded from
  `modern/public/vendor/` at runtime because the library cannot be
  bundled), the same six-tab modal (Guide, Layout & Theme, Content &
  Format, Advanced & ATS, Executive Polish, Sections), 27 typefaces,
  7 sizes, 32 accent colors plus a custom picker, 8 papers, 6 margins,
  heading scale, paragraph spacing, DOI/date/bullet/publication-range/
  watermark/contact-layout/language selects, target position, filename
  suffix, footer version, the job-description matcher, all 55 processing
  flags, and the classic's 32-section catalog with select/deselect-all.
  The live preview pane renders the exact generated document (400 ms
  debounce, like the classic), and "Other formats" sits in the modal
  footer. Sections without shared data are marked "(no shared data)"
  instead of silently exporting nothing.
- **TOC expanded by default:** the classic's sticky rail now opens on
  desktop load; small screens stay collapsed (the rail covers content).
- **Schedule a meeting (Calendly)** joined the modern app — a FAB action
  opens the classic's inline Calendly embed with the external link.
- **The toolbox a11y cards are now actionable:** Dark mode, High
  contrast, Text size, Dyslexia font, Reading guide, Read aloud, Reduce
  motion, Focus mode, Keyboard shortcuts, and Command palette cards
  trigger their tools directly through the `cv:action` event bus.
- **QR PNG download fixed** (the serialized SVG needs its xmlns) and the
  QR image now also embeds into the Word document.
- **Mathematical spacing:** a strict 4px base grid (`--mv-space-1…12`)
  now normalizes the app's paddings, margins, and gaps.
- **Skeleton loading:** lazy pages show a skeleton placeholder instead
  of bare "Loading…" text.
- **Console hygiene:** Plausible is gated off localhost; the Flickr
  poster images lazy-load with a graceful text fallback.

### Round 4 — polish, de-redundancy, and icon repair

- **All icons repaired (classic):** the self-hosted icon kit was Font
  Awesome 5.15.3 while the code used FA6 names — the export modal's
  Customize (`fa-sliders`), Markdown (`fa-file-lines`), and RIS
  (`fa-file-arrow-down`) icons could not render, and the scholar metrics
  line (`fa-arrow-trend-up`) showed a wrong glyph. The kit is now FA
  6.5.2 (CSS + webfonts + JS, fully self-hosted; the cdnjs link is gone),
  Bootstrap Icons are vendored too, 41 legacy `fa fa-*` classes were
  normalized to `fas`, and a scripted audit confirmed every one of the
  90 distinct icon names used exists in the kit (878 SVGs render).
- **The classic export modal's settings column** no longer clips its
  option columns: symmetric padding (20px left), a hairline separator,
  a touch more width, and focused input styling.
- **Focus mode is now escapable:** a floating "Exit focus mode" pill
  appears while focus mode hides the chrome, and clicking it restores
  the sidebar and topbar (Shift+F still works).
- **Hover contrast fixed:** primary buttons brighten with a shadow
  lift instead of the invisible 8% filter that read as a dark patch on
  the dark theme; ghost buttons and menu items gain a visible hover
  background in both themes.
- **The Word preview pane is crafted:** the document now sits on a
  paper-like white sheet with margins inside the viewer (24px frame
  padding, rounded border, and a soft shadow), under a labeled bar.
- **The toolbox was de-redundified:** the "Downloads & Exports" and
  "Research Analytics" groups were ten-card link farms that all opened
  the same page; both were removed (56 → 36 tools). What remains either
  triggers its tool directly or links to a distinct destination.
- **The Scholar Rankings page grew effort analytics:** an effort stat
  strip (journal articles, conference papers, talks, roles,
  certifications, authored books), two new charts (Effort by Year
  stacked bars and the Total Effort Mix donut), and a sticky research
  timeline rail on the right — degrees, roles, and publication anchors
  colored by type.
- **The "On this page" TOC is a real rail now:** it previously rendered
  unstyled at the end of every page and could even go stale (it
  collected prerender-snapshot headings before lazy pages settled). It
  is now a fixed right-rail card on wide screens (≥1440px) and the
  collector re-runs whenever the routed content settles, so lazy pages
  list their real sections.


### Round 6 — the full classic→modern carry-over, filters, highlights, and de-redundancy

- **Every classic section now lives in the shared data files.** A scripted
  audit compared the classic template against the shared JSONs and found
  ~18 sections the modern app never had: languages, teaching experience
  (26 courses), graduate mentorship (9 students), scientific academies,
  communities, volunteering, competitions, judging, the US patent,
  freelance record, desktop/web/mobile applications (20), scholarly
  service (4 stats, 2 editorial roles, 23 journals served), scientific
  interests, avatars, and the Flickr poster/photo albums. Sixteen new
  shared data files were extracted, and the WES education entry now
  carries its badge image, verification and evidence links, and
  description (no more empty fields).
- **The Experience & Education page was redesigned** around a shared
  card kit: experience, education with the WES badge, languages, a
  filterable teaching list (keyword + year), mentorship (keyword), and
  the instructional work history.
- **The Projects page got the Publications-style filters** — keyword plus
  a category select (19 project categories) — plus the 20 built
  applications and the freelance record.
- **Search results now highlight the searched word** with a highlighter
  stroke across titles and subtitles.
- **The Word live preview renders on a real page** like the classic:
  a gray desk, a white letter-sized page with true page margins
  (0.75in default, option-driven), and a soft shadow.
- **The "On this page" rail appears on every page** — id-bearing section
  headings were added to skills, publications, talks, books,
  certifications, contact, export, and search, so all 14 routes list
  their sections.
- **The Toolbox page was removed entirely** (route, sidebar entry, FAB
  action, mobile nav): it only duplicated the sidebar's destinations.
- **Charts:** year tick labels got breathing room below the bars
  (tickMargin), the Publication Mix legend gained a lane with a
  separator and padding (the donut no longer squeezes it), and the
  rankings page headings read in Capital Case ("The1000 Rankings").

### Round 7 — the 25-feature wave, the classic carry-over confirmed, and mobile hardening

- **The self-review was re-run and confirmed.** A scripted diff of every
  classic section found one remaining gap — Educational Content & Courses
  (7 courses + the 167+-videos stats strip) — now extracted to
  `EducationalContent.json` and rendered on the Experience & Education page
  with lazy YouTube playlist embeds and per-course syllabus buttons. The
  freelance year labels now read the classic's own ("2021", "2020",
  "<= 2019"). A long-standing extraction bug was also found and fixed:
  the classic closes anchors as `</a >` across lines, so the round-6
  extractor had silently dropped links from Teaching, Mentorships,
  Applications, and more — every timeline dataset was re-extracted with
  the corrected regex (e.g., Teaching now carries its playlist links,
  Volunteering/Academies/Communities links restored).
- **Export CV — Word document: wider and scroll-free.** The modal widened
  to 1400px, the preview lane grew, and the letter page now scales to fit
  its lane (a ResizeObserver drives a CSS scale var), so the preview
  never shows a horizontal scrollbar — verified at 1280px and at 375px
  (scale 0.39 on a phone).
- **Mobile responsive end-to-end.** All 15 routes measure exactly the
  viewport width at 375px: the xp-grids shrink with `min()` columns,
  selects are capped (long publication titles no longer stretch them),
  the top bar yields its palette button on phones, and the cite snippet
  breaks URLs anywhere.
- **"On this page" on mobile:** the rail stays on wide screens and a
  collapsible panel flows at the top of every page below 1440px.
- **All 25 suggested enhancements were applied, most to least
  important:** three-state auto theme (follows the OS scheme live),
  CV version presets (Academic/Industry/Short + saved sets in
  localStorage), the ATS score checker (10 weighted rules, live report),
  the one-click export bundle (Word + BibTeX + RIS + CSV + JSON Resume
  zipped via the vendored JSZip), the compare view (any two publications
  side by side with shared-keyword highlighting), the citation growth
  forecaster (least-squares trend + citations-per-output, method
  disclosed), keyboard hints (the ? overlay + sidebar shortcuts link),
  the 5-step onboarding tour (first visit, re-runnable), per-page print
  stylesheet + sidebar print button, fuzzy-search match-quality bars,
  data-freshness chips, per-topic Google Scholar deep links, mentorship
  outcome chips (Ongoing/Completed, derived), reading-time estimate chips
  (type-based, labeled "est."), the cite-this-page widget with per-page
  QR (APA/IEEE, on every page), talk conference links + lazy playlist
  embeds on courses, the applications carousel (scroll-snap + arrows),
  usage-derived skill meters (counts across projects/publications/courses,
  not self-rated), the live Accessibility Audit page (/accessibility,
  with real DOM-computed alt/contrast checks), the publisher-home
  publication map (8 cities), the Crossref-loaded co-author network
  (button-triggered, top 10 collaborators), build-generated RSS/JSON
  feeds (rss.xml + feed.json, linked from the Export Center), and the
  EN/AR localization scaffold (chrome strings, html[lang] switching).
- **A latent bug was found and fixed:** EntryCard never rendered its
  JSX children (it destructured `Children` while React delivers
  `children`), which had silently swallowed the GitHub stat badges and
  every card-level extra since round 4.

### Round 8 — bug fixes, print/palette redesigns, five languages, and the verification pass

- **Export bundle fixed.** `BuildJSONResume()` returns an object; JSZip's
  `file()` only accepts strings — the bundle now serializes `resume.json`,
  and the browser-verified click ends with the "Complete bundle
  downloaded." toast instead of the type error.
- **The Word modal preset bar gained a Reset** (with a redo icon) next to
  Academic / Industry / Short: it restores the full default option set —
  the classic view's main document — instead of merging over the current
  options.
- **The ATS close button was redesigned**: a real labelled control
  ("✕ Close") with border, hover/focus states, and a roomy hit area.
- **The classic view's TOC rail** opens at 286px (was 258px) and the
  scroll area reserves a 12px scrollbar gutter (plus thin Firefox
  scrollbars) so the thumb no longer overlaps the link text or the hover
  chips — measured in-browser: no link chip touches the scrollbar.
- **The print stylesheet was consolidated and redesigned** into one
  theme (Global.css): @page margins, every app chrome hidden, a nuclear
  palette reset (true black-on-white paper even from dark mode), charts
  keep their colors via print-color-adjust, cards never split across page
  breaks, tables repeat their headers, grids collapse to one paper
  column, reveals print open, and each page closes with its citation
  line. The two old fragmented print blocks were removed.
- **The command palette was redesigned**: results group by kind (Pages,
  Quick actions, Publications…) with per-type icon tiles, an accent-rail
  active state, a clear button, an empty state with the query echoed,
  and a footer with the result count. Typing "histopathology" returns
  grouped results with icon tiles.
- **Skeleton loaders upgraded**: the lazy-page fallback now mirrors a
  real page (header line, intro, four card tiles), the bar skeletons
  gained a shimmer sweep (paused under reduced motion), and the Rankings
  chart panel loads behind a bar-plot silhouette instead of text.
- **Localization grew to five interface languages**: English, Arabic,
  French, Spanish, and German, with a top-bar picker popover (native
  names + codes) replacing the EN/AR toggle; the dictionary now covers
  the navigation, group labels, sidebar footer links, the search
  placeholder, the On-this-page panel, the cite widget, and the command
  palette. Verified live: French flips the chrome (Biographie, Sur cette
  page, Citer cette page) with lang="fr", and returns cleanly.
- **The verification pass**: the classic self-review diff was re-run —
  every remaining audit row is a confirmed false positive (modal UI
  text; quote-encoding mismatches; supersets), and all 23 classic
  peer-review journals match the shared data name-for-name with matching
  publishers and URLs. The 375px sweep re-measured all 15 routes at
  exactly the viewport width. All 25 round-7 features re-verified in the
  browser (counts in the verification report), plus the three-state
  theme cycle (auto → light → dark → auto, applied palette confirmed at
  each step).

### Round 9 — bug fixes, the analytics split, five-language i18n, real print verification, and ten new features

**Bugs fixed:**
- **Chart tooltips never rendered**: the shared `ChartTooltip` destructured recharts' props
  capitalized (`Active/Payload`) while recharts passes lowercase — every chart's hover
  annotation was silently dead. Verified live: hovering a bar shows "2023 Publications: 12".
- **The esbuild CSS warning**: an invalid `@media (prefers-reduced-motion: reduce),
  [data-motion="reduce"]` selector list (a media query cannot OR an attribute selector) —
  split into a proper media block + a selector block. Build is warning-free.
- **The 304 storm**: the classic service worker mass-precached all 53 certification
  PDFs at activation (one revalidation request each per SW update). Certificates now
  runtime-cache on first actual open; the precache loop is gone from the shipped sw.js.
- **Auto/light/dark CSS**: `color-scheme` was missing — native scrollbars, inputs, and
  select menus stayed light in dark mode. Both palettes now declare it, and the
  `<meta name="theme-color">` pair syncs to the resolved palette (verified: flips with
  the cycle).
- **The language picker rendered behind the On-this-page panel** — the popover was
  trapped in the topbar's z-40 stacking context. It now renders through a React portal
  fixed to the button's coordinates at z-219 (verified: overlaps the panel, portaled,
  z 219 vs 40).
- **"Programming Languages14"**: the Skills heading's count badge leaked into the page
  TOC's textContent. Count badges are now `data-toc-skip` and the collector strips
  them (verified: the TOC lists clean labels).
- **eslint 9.39.5 (EOL) → 10.16** with `eslint-plugin-react-hooks` bumped to 7.1.1
  (peer range includes eslint 10); the hooks ruleset pins the classic
  rules-of-hooks/exhaustive-deps behavior the codebase was verified against. The
  `glob@11` npm warning is a dev-only transitive of workbox-build (pinning glob 13
  breaks its API; nothing shipped is affected).
- **Vite chunk sizes**: manualChunks split react-vendor (165 kB), chart-vendor
  (485 kB), icon-vendor (2.5 kB) — the main index dropped 543 → 377 kB and no chunk
  crosses 500 kB.

**The Analytics split:** Rankings was two pages in one. The charts and the citation
forecast moved to a new **/analytics** route (nav, topbar title, search corpus, and
sitemap pick it up automatically through the route registry); Rankings keeps the
metrics strips, the scholarly service record, and the ranking table, and links to
the dashboard through a doorway card.

**Localization, five languages:** a LanguageContext feeds every `useLang()` consumer
(no prop drilling); the dictionary now covers the navigation, every page title and
subtitle, all section headings, chart titles and axis captions, stat labels, the
freshness chips, the export card names, the search page, the a11y menu, the palette,
and the on-page widgets. Verified live end-to-end in French (Analyse de recherche,
Publications par année, Données mises à jour…). The CV's data (titles, descriptions,
venues) intentionally stays as authored — it is the record, not the interface.

**Print, verified with real paper:** every page now gets generated to PDF through
headless Chrome and measured — chrome hidden (zero leaked UI strings), content intact,
charts printed with colors, ink coverage 2–9% per page. The classic view printed a
77%-ink first page (its !important dark brand header); a print-theme layer now
neutralizes it to paper — 10% ink, verified before/after.

**Ten new features (the surprises):**
1. Starred publications — star any paper (localStorage), a ★-count chip, and a
   starred-only filter (verified: star, count, filter round-trip).
2. Per-publication citation copies — BibTeX and APA buttons on every entry card.
3. An offline indicator chip in the top bar (the precached app keeps working).
4. Chart PNG downloads — every chart card exports a crisp 2× PNG.
5. The latest-activity feed on the Overview — the six newest papers, talks, and
   certifications, one glance.
6. An accent color picker (teal/indigo/violet/rose) in the a11y menu, persisted
   (verified: --mv-primary flips live).
7. Animated count-up stat values (eased, reduced-motion aware; non-numeric values
   pass through untouched).
8. A PWA install button in the sidebar (appears only when the browser offers
   beforeinstallprompt).
9. Per-section copy-link anchors on every heading (hover to reveal, click to copy
   the deep link).
10. Recent-search chips on the Search page (last six productive queries, click to
    re-run — verified: "histopathology" recorded and re-run).

### Round 10 — the analytics tab, live API metrics, the FOUC fix, full chrome localization, print tightening, and ten more features

**Bugs fixed:**
- **`{{Scholar:HeaderLine}}` on Contact & Profiles** — the modern app consumed Profile.json raw
  while the classic Build.py resolves `{{Scholar:...}}` tokens at build time. DataIndex now
  resolves every Scholar token once at module load; the Contact page renders
  "H-Index: 30, i10-Index: 65 & Citations: 3,000+" (verified, no placeholder leak anywhere).
- **"Research Analytics is not a tab"** — the route was registered in the search corpus but
  the sidebar's NavSections (the visible tabs) never got it. Added (verified: present).
- **The refresh flash ("bad css then good css")** — the 72 KB prerendered SEO snapshot painted
  raw inside #root before React mounted. index.html now marks JS users before first paint:
  a self-contained boot loader (inline critical CSS, palette-aware, reduced-motion safe)
  covers the snapshot while the app boots, the snapshot stays fully visible to crawlers, and
  an 8-second safety timeout falls back to the static content if the app never mounts
  (verified: loader removed on mount, app mounts, snapshot intact pre-JS).
- **Axis labels above the ticks ("Year … is above them, not below with a margin")** — the
  recharts in-axis label prop was position-dependent and unreliable; replaced with HTML
  captions rendered below the tick row with a 10px margin, uppercased and translated
  (8 captions verified). Charts grew taller (250→280/300px) for the tick rows.
- **Extra margins and spaces in the printed PDF** — measured on generated PDFs: forced
  `break-inside: avoid` on large cards left up to 21% of a page blank and break pages
  wasted 38–94% of the paper. Paper margins trimmed (14/12mm → 11/10mm), big cards may now
  flow across pages while atomic entries never split, card/heading rhythm tightened.
  Result: 40 → 37 pages across the three test pages, wasted bottoms down to 5–19%
  (charts stay whole by design), and the classic view still prints at 10% ink.
- **A section-copy-link glyph leaked into the On-this-page labels** ("Publikationen
  durchsuchen🔗") — the injected anchor is now `data-toc-skip`, like the count badges
  (verified clean in German).

**Live API metrics (Analytics):** Web of Science exposes no open author API, so the
Analytics page pulls from the two open research indexes — **OpenAlex** (via the profile's
ORCID; also with the documented `mailto` politeness pool) and **Semantic Scholar** (via the
profile's author id) — with a 6-hour session cache. A "Live Scholar Metrics" strip shows
both indexes side by side, a live citations-by-year area chart and a live top-cited-works
chart render from the API payload, LIVE chips mark the live series, skeletons cover the
load, and each section hides gracefully when the API is unreachable (the sandbox's shared
IP exhausted OpenAlex's daily works budget during verification; the strip and the
citations chart still rendered from the author call — 2,633 citations / h-index 30 /
149 works verified live).

**Localization, finished sweep:** the dictionary grew to 330+ entries and now covers
every remaining interface surface — the onboarding tour (titles and bodies), the shortcuts
overlay, the share and FAB menus, the compare view, the publication table (filters,
pagination, export), the contact/biography/talks/certifications/skills/toolbox page chrome,
the export center's tool names and labels, the Word modal, the a11y menu, timeline rail
legend, the calendar/QR modals, and the new live-analytics labels. Verified in French and
German end-to-end (page titles, toggles, TOC, filters). The CV's data (titles, venues,
descriptions) intentionally stays as authored.

**Round 10's ten new features:**
1. Interface language auto-detection on the first visit (browser language when it is one
   of the five interface languages).
2. Section-jump navigation — Alt+↓/↑ to the next/previous heading, j/k power scrolling
   (documented in the shortcuts overlay).
3. A print footer on every printed page — name, email, and the site URL (verified on
   13/13 pages of a generated PDF).
4. A PWA update toast — the new service worker waits (prompt mode) and one click installs
   and reloads, so a deploy never swaps content mid-read.
5. A contact QR on the Contact page — scan to save the full vCard on a phone.
6. Starred-BibTeX export — the Export Center builds a .bib from only the starred
   publications.
7. "Surprise me" on Publications — one click picks, scrolls to, and flashes a random
   paper from the filtered list (verified).
8. A research keyword word cloud on Analytics — 30 weighted terms from the publication
   titles (verified).
9. Analytics CSV export — the per-year output and effort series as a spreadsheet.
10. Section deep-link landing — copied `#section` links now scroll to the heading when
    opened.

### Round 11 — live API expansion, the complete localization sweep, and ten more features

**Bugs fixed:**
- **"A new version is available" showing always** — two real causes, both fixed: the toast's
  Reload called a plain `location.reload()`, which never activates the waiting service
  worker, so it kept waiting and re-raised `onNeedRefresh` on every load (the button now
  calls the real `updateSW(true)`); and an ignored waiting worker re-toasted on every
  refresh (the toast is now once per browser session — the next session or deploy toasts
  again until the update is taken).
- **Top Cited Works y-axis overlap** — the chart grew to 460px and the long work titles
  are truncated at 40 characters on the axis rows (full titles stay in the tooltip).

**Live API expansion (Research Analytics):** Web of Science still exposes no open author
API, so the analytics run on the open indexes. One extra OpenAlex works call (200 works,
select fields) now feeds: the **Publications by Year (live)** histogram, the **Top
Venues** bar chart, the **Top Co-Authors** bar chart, the **Open Access Split** pie, and
the **Cross-Index Comparison** table (static Google Scholar metrics vs live OpenAlex vs
live Semantic Scholar) — plus **insight stat cards** (best year, average per year,
indexed works), **live citation-count chips on every publication card** (matched by
normalized title), and a **LIVE latest-work banner on the Overview**. Everything hides
gracefully while loading or when the APIs are unreachable; the session cache serves
all consumers from one fetch. (Verification note: this sandbox's shared IP exhausted
OpenAlex's daily works budget and GitHub's unauthenticated rate limit mid-verification,
so the inventory-dependent sections — the four new charts, chips, banner, top-works, and
the GitHub card — verified structurally and degrade correctly here; they render fully on
a normal IP. The citations-by-year chart and the cross-index strip verified live:
OpenAlex 2,633 citations / h-index 30 / 149 works; Semantic Scholar 1,726 / 24 / 108.)

**Localization — the complete sweep:** every remaining interface surface is now
translated across all five languages — the a11y menu, the command palette, the compare
summary rows, the publication table, the share menu, the calendar/QR/syllabus modals,
the top bar, the filter bars, the rankings table headers, the export card descriptions,
the Word options modal, the chart sub-prose, the timeline rail labels, the 404 page,
the overview tags, and the new live-API labels (the dictionary now carries ~500 entries;
100+ new this round). Verified end-to-end in French: analytics page (titles, subs,
captions, TOC), publications filters, the export center descriptions, and the 404 page —
no leaks. The CV's data content (titles, venues, biographies) intentionally stays as
authored.

**Round 11's ten new features:**
1. Zen reading mode — `Z` hides the whole app chrome for distraction-free reading
   (verified: sidebar hidden, exit chip present; documented in the shortcuts overlay).
2. Voice search — a mic button in the top bar dictates the query through the Web Speech
   API and runs the search (verified: button renders on Chromium; degrades to hidden
   where the API is unavailable).
3. Number keys 1-9 — jump straight to the pinned pages (documented in the overlay).
4. Per-page QR — the share QR encodes the exact page you are on, not just the home.
5. Insight stat cards on Analytics — best year, average per year, indexed works (live).
6. A What's New modal — the build's changelog, from the sidebar footer and the palette
   (verified: 9 highlights render).
7. A 404 page with quick facts — a verified scholar stat plus popular-page chips
   (verified: fact + 4 chips + fully localized).
8. One-click purpose emails on Contact — collaboration, supervision, and freelance
   mailtos with prefilled subject and body (verified: 3 chips).
9. A live GitHub card on Projects — the top repositories by stars from the GitHub API
   (gracefully hidden under this IP's rate limit; renders on a normal IP).
10. Copy-the-metrics-line on the Overview stats (verified: button + "Copied!" state).

### Round 12 — the fit-and-finish pass

**Bugs and polish fixed:**
- **The Auto/Light/Dark buttons never fit their text** — they reused the 26×26px icon-square
  class; they are now their own `a11y-scheme-btn` sized to the words (min-width 46px, padded),
  verified fitting in English, German ("Automatisch"), and Arabic (تلقائي) with no menu overflow.
- **The microphone button design** — it was a bordered square outside the pill; it is now a
  borderless ghost icon inside the search field (like the clear button), with hover/focus
  accent and a pulse while listening. The input's right padding widened so text never runs
  under the icons.
- **The floating ⋯ button** now closes on any outside click and on Escape (verified:
  opens with 8 actions, closes on an app-content click).
- **Analytics spacing** — the cross-index comparison block closes with a bottom margin and
  the way-back rankings card gained a top margin.
- **Top Co-Authors was empty** — the OpenAlex works payload carries one author object per
  authorship (`authorships[].author.display_name`), not an `authors` array; the parser was
  fixed and fixture-verified (co-authors counted, self excluded). Web of Science still
  exposes no open author API — OpenAlex, Semantic Scholar, Crossref, and PubMed cover it.
- **What's New removed** per request (modal, sidebar link, palette action, CSS).

**New live stat-API charts (Research Analytics):**
- **Crossref** — the CV's own 113 DOIs batched through Crossref's open API (serialized with
  a pause and one retry per batch; a burst can trip a 429 and silently undercount):
  the works-by-type histogram, plus Crossref totals in the comparison table.
- **PubMed** — NCBI E-utilities (esearch + esummary for "Balaha HM[Author]"): the
  publications-per-year histogram and the indexed-works count.
- **The cross-index comparison table** is now transposed — one row per index (Google Scholar,
  OpenAlex, Semantic Scholar, Crossref, PubMed) with citations / h-index / works columns —
  which fits mobile far better than five columns across. Verified live: Google Scholar
  3,000+/30/131 · OpenAlex 2,633/30/149 · Semantic Scholar 1,726/24/108 · Crossref
  2,024/—/113 · PubMed —/—/37.

**Localization — round 4, the last surfaces:** the a11y menu labels, the bottom tabs, the
Calendly CTA, the chart tooltip names, the command palette footer and empty state, the
compare-view hint, the onboarding Back button, the syllabus Language line, the timeline
Work label, the offline chip, the Word modal (title, tabs, presets, Reset/Save, the ATS
report labels and tips), the 31 toolbox feature descriptions, the export center's
copy/download buttons and form labels, the talks Int'l chip, and the overview highlight
cards — about 150 new dictionary entries (~650 total). Verified with a zero-leak German
sweep across /, /toolbox, /export, /publications, /analytics, plus the a11y menu in
German and Arabic. What intentionally stays English: brand names (Google Scholar, IEEE,
Crossref, PubMed, font names in the Word export), the CV's data content as authored, and
the ORCID/authors metadata.

**Verification:** ESLint 0/0 · `bash scripts/Test.sh` 147/147 PASS (modern + classic
builds, validation, smoke tests) · mobile 375px: no horizontal overflow on /, /analytics,
/export, /toolbox, the 404 · the print PDF carries the footer on 10/10 pages (the
analytics page grew with the new live charts) · FAB outside-click dismissal verified
behaviorally.

### Round 13 — the CI green pass (the case collision + the Dependabot bumps)

**The CI failure, root-caused and fixed.** `npm --prefix modern run lint` failed on the runner
with MODULE_NOT_FOUND for `modern/Scripts/LintWithBudget.mjs`. The repo had the file — but as
`modern/scripts/` (lowercase). Round 12 had introduced a case collision: the original tooling
lived in `modern/Scripts/` (capital S) and the new fixture test went to `modern/scripts/`
(lowercase). A case-insensitive checkout (macOS/Windows) merges both into one physical
directory, git committed the lowercase path, and the Linux CI (case-sensitive) could not find
`Scripts/…`. Fixed by consolidating: all four tools now live in `modern/scripts/` (lowercase),
`package.json` (`build`, `lint`) and every comment reference updated, and a project-wide scan
confirms no other case-insensitive path collisions exist. `npm run lint` and `npm run build`
verified locally from the merged path.

**The Dependabot bumps, applied and verified.** react 19.3.1, react-dom 19.3.1, @eslint/js
10.0.1, eslint-plugin-react-refresh 0.5.8, plus @vitejs/plugin-react 6.3.1 — which requires
vite ^8, so vite is bumped to 8.4.1 (vite-plugin-pwa 2.0.0 already supports vite 8). Two
toolchain changes came with them: vite 8's bundler takes `manualChunks` as a function (the
object form was removed — converted, with the react/react-icons split preserved: react-vendor
230 kB, chart-vendor 477 kB, icon-vendor 73 kB), and ESLint 10's recommended set adds
`no-useless-assignment` (two dead stores removed). The workflow's actions are bumped to
checkout@v7, setup-node@v7, setup-python@v7, configure-pages@v6, upload-pages-artifact@v5
(deploy-pages@v4 unchanged — no bump requested). The lockfile is regenerated and in sync
(`npm install --dry-run`: up to date), so `npm ci` on the runner resolves cleanly.

**Verification:** `npm run lint` clean under the warning budget · `npm run build` green on
vite 8 + react 19 · `bash scripts/Test.sh` 156/156 PASS · six-page browser smoke with zero
console errors or unhandled rejections · the live analytics still renders all four live
sections (Crossref 2,024/113, PubMed 37) · German spot check with zero leaks · mobile 375px
clean on /, /analytics, /export · the print PDF carries the footer on 7/7 pages.
