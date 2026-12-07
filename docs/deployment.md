# Deployment

## What CI does

`.github/workflows/Deploy.yml` runs on every push to `main` (and on pull
requests, without deploying):

1. **Quality gate** — the same checks the repository ships locally:
   - `npm --prefix modern run lint` (ESLint with the
     [.lint-warning-budget](https://github.com/HossamBalaha/HossamBalaha.github.io/blob/main/.lint-warning-budget)
     ratchet — zero new warnings allowed),
   - `npm --prefix modern run build` (the Vite production build into
     `dist/modern/`),
   - `python3 scripts/Build.py` (the classic view into `dist/`),
   - `python3 scripts/Validate.py` (143+ checks: data counts vs rendered
     counts, no leftover markers or tokens, every local file reference
     exists, the service worker precache is complete, the sitemap lists
     both views),
   - `python3 .github/scripts/check_repo.py` (the governance surface:
     required files, YAML validity, no placeholders).
2. **Deploy** — `dist/` is uploaded as the Pages artifact and deployed.
   A red check at any point stops the deploy.

## One-time repository setup

1. Push this repository's contents to `HossamBalaha.github.io` (the
   `<user>.github.io` root repository).
2. In **Settings → Pages**, set Build and deployment → Source to
   **GitHub Actions** (NOT "Deploy from a branch" — that would serve the
   raw repository instead of the build).
3. Push to `main`. The site goes live at
   <https://hossambalaha.github.io/> (classic) and
   <https://hossambalaha.github.io/modern/> (the modern app).

## The deploy layout

| URL | Served from | Built by |
| --- | --- | --- |
| `/` | `dist/index.html` | `scripts/Build.py` (classic view) |
| `/modern/`, `/modern/#/publications`, … | `dist/modern/` | `npm --prefix modern run build` (Vite) |
| `/assets/…` (certificates, CSS, JS) | `dist/assets/` | copied by the classic build |
| `/sitemap.xml`, `/sw.js` | `dist/` | generated per build |

Both builds land in the same `dist/` tree, so one Pages artifact carries
both views. The service worker precaches the app entry (`./modern/`,
`./modern/index.html`) and every certificate PDF, and its cache version is
stamped per build, so returning visitors get fresh content after the deploy
(the standard service-worker update cycle: one potentially stale load, then
the new cache takes over).

## ReadTheDocs

`.readthedocs.yaml` builds this documentation with Sphinx + Furo on every
push. Import the project once at
[readthedocs.org](https://readthedocs.org) (import from GitHub, the
configuration in `.readthedocs.yaml` is picked up automatically), then the
docs live at `https://<project-slug>.readthedocs.io/`.
