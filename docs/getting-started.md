# Getting started

## Use it right now — nothing to install

Both views run live from GitHub Pages:

- **Classic view:** <https://hossambalaha.github.io/>
- **Modern app:** <https://hossambalaha.github.io/modern/>

Bookmark whichever you prefer — the two views cross-link in their navigation
bars, so you can flip between them at any time.

## Run everything locally

The full local test flow needs Python 3.11+ and Node 20+:

```console
$ bash scripts/Test.sh
```

That single command:

1. Installs the React app dependencies (`npm install`).
2. Lints the app with the [warning budget](https://github.com/HossamBalaha/HossamBalaha.github.io/blob/main/.lint-warning-budget) (zero new warnings allowed).
3. Builds the React app into `dist/modern/` (Vite) **and prerenders the crawlable SEO snapshot** into its `index.html` (`modern/Scripts/PrerenderSeo.mjs`).
4. Builds the classic view into `dist/` (Python, no third-party packages).
5. Validates the whole build — data counts, links, both service workers, the SEO metadata and JSON-LD, the sitemap (146+ checks).
6. Smoke-tests a local server: both views (and the modern app's PWA assets) must return HTTP 200.

## Preview in a browser

To keep a local server running while you browse:

```console
$ python3 scripts/Build.py            # build both views first (see Test.sh)
$ python3 scripts/Serve.py --port 8000
```

Then open <http://127.0.0.1:8000/> (classic) or
<http://127.0.0.1:8000/modern/> (modern app).

With `--watch`, saving any file under `data/`, `templates/`, `assets/js/`, or
`assets/css/` rebuilds the classic view before the next request:

```console
$ python3 scripts/Serve.py --watch
```

The modern app has its own dev server with hot reload while you edit the
React sources:

```console
$ cd modern
$ npm run dev
```

```{note}
The React dev server serves the app at `/modern/` (the same base path as
production), so asset paths behave identically in development and deployment.
```

## Make your first edit

Open `data/Papers.json`, add a new entry at the top of the array, save, and
re-run `bash scripts/Test.sh`. The paper appears in **both** views — the
classic view's Published Journal Articles list and the modern app's
Publications tab. The full recipe lives in the {doc}`data-guide`.
