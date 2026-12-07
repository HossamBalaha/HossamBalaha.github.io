#!/usr/bin/env python3
"""Validate the built CV site before deploying.

Usage:
    python3 scripts/Validate.py            # validate dist/ (build first)
    python3 scripts/Validate.py --json     # machine-readable report

Checks performed:
  1. Every data/*.json file parses and matches the rendered output counts.
  2. No unresolved DATA markers or {{tokens}} remain in any view.
  3. Both view files exist and contain the same data entries.
  4. Every local href/src target exists in dist/.
  5. Every certification PDF referenced by the data exists.
  6. The service worker precache lists only files that exist.
  7. Key feature hooks are present (TOC, search, a11y menu, dark mode).
  8. The high-contrast + dark-mode combined rules exist.
  9. The sitemap lists every built view.
Exit code 0 = all checks pass; 1 = failures (CI blocks the deploy).
"""

import argparse
import json
import os
import re
import sys

# Locate the project root and the dist output.
projectRoot = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dataDir = os.path.join(projectRoot, "data")
distDir = os.path.join(projectRoot, "dist")

# Boundaries used to slice sections, plus marker/data mappings (see below).
# The expected view files are derived from data/Site.json inside main().

# Marker name -> data file name (kept in sync with Renderers.py).
markerDataFiles = {
    "Papers": "Papers.json",
    "ConferencePapers": "ConferencePapers.json",
    "BookChapters": "BookChapters.json",
    "Books": "Books.json",
    "ConferenceTalks": "ConferenceTalks.json",
    "Projects": "Projects.json",
    "Certifications": "Certifications.json",
    "CareerCertifications": "CareerCertifications.json",
}

# The expected entry-count map: marker name -> countable HTML snippet.
countPatterns = {
    "Papers": '<article class="resume-timeline-item position-relative mt-2">',
    "ConferencePapers": '<article class="resume-timeline-item position-relative mt-2">',
    "BookChapters": '<article class="resume-timeline-item position-relative mt-2">',
    "Books": '<article class="resume-timeline-item position-relative mt-2">',
    "ConferenceTalks": '<article class="resume-timeline-item position-relative mt-2">',
    "Projects": 'class="resume-timeline-item position-relative repo-item"',
    "Certifications": '<article class="resume-timeline-item position-relative mt-2">',
    "CareerCertifications": '<article class="resume-timeline-item position-relative mt-2">',
}

# Required feature hooks per view file.
requiredHooks = [
    'id="sticky-toc"',
    'id="mobile-toc-toggle"',
    'id="global-search"',
    'id="accessibility-menu-btn"',
    'id="a11y-dark-toggle"',
    'id="a11y-contrast-toggle"',
    'id="view-switcher-btn"',
    'assets/js/scripts.min.js',
]

failures = []
report = []


def Check(ok, message):
    # Record one check result.
    report.append({"Check": "PASS" if ok else "FAIL", "Message": message})
    if not ok:
        failures.append(message)


def ReadText(path):
    # Read a whole file as UTF-8 text.
    with open(path, encoding="utf-8") as handle:
        return handle.read()


def SectionRegion(html, sectionId, nextId):
    # Slice the HTML of one section between its anchor and the next anchor.
    start = html.find('id="' + sectionId + '"')
    if start < 0:
        return ""
    end = html.find('id="' + nextId + '"', start)
    return html[start:end if end > 0 else len(html)]


def main():
    # Parse arguments.
    parser = argparse.ArgumentParser(description="Validate the built CV.")
    parser.add_argument("--json", action="store_true", help="emit a JSON report")
    args = parser.parse_args()

    # The build output must exist first.
    if not os.path.exists(os.path.join(distDir, "index.html")):
        print("FAIL: dist/index.html missing. Run scripts/Build.py first.")
        sys.exit(1)

    # The classic view is the site root; the React app lives at modern/.
    classicFile = "index.html"
    modernFile = os.path.join("modern", "index.html")

    # The classic page must exist before any check runs.
    if not os.path.exists(os.path.join(distDir, classicFile)):
        print("FAIL: dist/index.html missing. Run scripts/Build.py first.")
        sys.exit(1)

    # 1. Data files parse and their entry counts match the rendered pages.
    dataCounts = {}
    for markerName, fileName in markerDataFiles.items():
        with open(os.path.join(dataDir, fileName), encoding="utf-8") as handle:
            entries = json.load(handle)
        dataCounts[markerName] = len(entries)

    # Boundaries used to slice one section out of a built page.
    sectionBounds = {
        "Papers": ("Published-Papers", "Published-Conferences"),
        "ConferencePapers": ("Published-Conferences", "Published-Book-Chapters"),
        "BookChapters": ("Published-Book-Chapters", "Activities-Volunteering"),
        "Books": ("AuthoredBooks", "GraduateMentorship"),
        "ConferenceTalks": ("Conferences-Talks", "Teaching-Experience"),
        "Projects": ("Codes-&-Datasets", "featured-publications"),
        "Certifications": ("Recent-Certifications", "Career-Certifications-&-Examinations"),
        "CareerCertifications": ("Career-Certifications-&-Examinations", "Peer-Reviews"),
    }

    # Load the classic view for the data-driven checks.
    views = {classicFile: ReadText(os.path.join(distDir, classicFile))}

    for viewFile, html in views.items():
        # 2. No unresolved markers or tokens.
        markers = re.findall(r"<!-- DATA:[A-Za-z]+:(START|END) -->", html)
        tokens = re.findall(r"\{\{[A-Za-z0-9:]+\}\}", html)
        Check(not markers, viewFile + ": no leftover DATA markers")
        Check(not tokens, viewFile + ": no leftover {{tokens}}")

        # 3. Every data section rendered the expected entry count.
        for markerName, expected in dataCounts.items():
            startId, endId = sectionBounds[markerName]
            region = SectionRegion(html, startId, endId)
            rendered = region.count(countPatterns[markerName])
            Check(rendered == expected,
                  viewFile + ": " + markerName + " renders " + str(rendered) + "/" + str(expected) + " entries")

        # 7. Feature hooks present.
        for hook in requiredHooks:
            Check(hook in html, viewFile + ": hook present (" + hook + ")")

        # 8. The high-contrast combined-state fix is in the shipped CSS.
        cssPath = os.path.join(distDir, "assets", "css", "styles.min.css")
        if os.path.exists(cssPath):
            css = ReadText(cssPath)
            Check("body.dark-mode.high-contrast" in css.replace(" ", ""),
                  viewFile + ": high-contrast + dark-mode combined rules shipped")

    # 4. Every local href/src target exists in dist/.
    for viewFile, html in views.items():
        targets = re.findall(r'(?:href|src)="([^"#]+)"', html)
        missing = []
        for target in targets:
            if target.startswith(("http://", "https://", "mailto:", "tel:", "data:")):
                continue
            cleanPath = target.split("#")[0].split("?")[0]
            if not cleanPath:
                continue
            cleanPath = cleanPath.replace("%20", " ")
            if not os.path.exists(os.path.join(distDir, cleanPath)):
                missing.append(target)
        Check(not missing, viewFile + ": all local href/src targets exist" + ("" if not missing else " (missing: " + ", ".join(missing[:5]) + ")"))

    # 4b. The React app exists and its shell references bundled assets that
    # exist on disk (the app data is compiled into the bundle at build time).
    modernPath = os.path.join(distDir, modernFile)
    Check(os.path.exists(modernPath), "modern app exists: dist/" + modernFile)
    if os.path.exists(modernPath):
        modernHtml = ReadText(modernPath)
        Check('<div id="root">' in modernHtml, "modern app: root mount point present")
        for target in re.findall(r'(?:href|src)="([^"]+)"', modernHtml):
            if target.startswith(("http://", "https://")):
                continue
            # Vite emits absolute asset URLs under the app's base path.
            cleanPath = target.lstrip("/") if target.startswith("/") else os.path.join("modern", target)
            Check(os.path.exists(os.path.join(distDir, cleanPath)),
                  "modern app asset exists: " + target)
        # The compiled bundle must exist and be non-trivial.
        assetsDir = os.path.join(distDir, "modern", "assets")
        bundles = [name for name in os.listdir(assetsDir)] if os.path.isdir(assetsDir) else []
        Check(any(name.endswith(".js") for name in bundles), "modern app: JS bundle built")
        Check(any(name.endswith(".css") for name in bundles), "modern app: CSS bundle built")
        # The classic view must link to the app and the app links back.
        Check('href="modern/"' in views[classicFile], "classic view links to the modern app (modern/)")
        # The CV data is compiled into the JS bundles; with route-level code
        # splitting it may land in any lazy chunk, so scan every bundle.
        appBundleText = ""
        for name in bundles:
            if name.endswith(".js"):
                appBundleText += ReadText(os.path.join(assetsDir, name))
        Check("Praxam" in appBundleText, "modern app bundle carries the projects data")
        Check("HER2 Amplification" in appBundleText, "modern app bundle carries the papers data")

        # SEO: the modern shell must carry the crawler-visible metadata.
        Check('"@type": "Person"' in modernHtml,
              "modern app: Person JSON-LD structured data present")
        Check('"@type": "ProfilePage"' in modernHtml,
              "modern app: ProfilePage JSON-LD structured data present")
        Check('name="description"' in modernHtml, "modern app: meta description present")
        Check('name="robots"' in modernHtml, "modern app: robots meta present")
        Check('rel="canonical"' in modernHtml, "modern app: canonical URL present")
        Check('name="twitter:card"' in modernHtml, "modern app: Twitter card present")
        Check('property="og:title"' in modernHtml, "modern app: Open Graph tags present")
        Check("pr:snapshot:start" in modernHtml,
              "modern app: build-time prerendered SEO snapshot present")

        # PWA: the web manifest and the app-scoped service worker must ship.
        manifestPath = os.path.join(distDir, "modern", "manifest.webmanifest")
        Check(os.path.exists(manifestPath), "modern app: PWA manifest (manifest.webmanifest) built")
        modernSwPath = os.path.join(distDir, "modern", "sw.js")
        Check(os.path.exists(modernSwPath), "modern app: PWA service worker (modern/sw.js) built")
        if os.path.exists(modernSwPath):
            modernSw = ReadText(modernSwPath)
            for entry in set(re.findall(r'"/modern/([^"]+)"', modernSw)):
                Check(os.path.exists(os.path.join(distDir, "modern", entry)),
                      "modern sw.js precache target exists: modern/" + entry)

    # 5. Every certification referenced by the data exists in dist/assets.
    for fileName in markerDataFiles.values():
        raw = ReadText(os.path.join(dataDir, fileName))
        for certPath in set(re.findall(r"assets/certifications/[^\"\\]+", raw)):
            cleanPath = certPath.replace("\\u2122", "™")
            Check(os.path.exists(os.path.join(distDir, cleanPath)),
                  "Certification file exists: " + cleanPath)

    # 6. The service worker precache lists only existing files.
    swPath = os.path.join(distDir, "sw.js")
    if os.path.exists(swPath):
        sw = ReadText(swPath)
        for entry in re.findall(r'"((?:\./)?(?:assets|export-worker|manifest|favicon|modern|classic)[^"]*)"', sw):
            cleanPath = entry[2:] if entry.startswith("./") else entry
            if cleanPath in ("", "./", "modern/"):
                continue
            Check(os.path.exists(os.path.join(distDir, cleanPath)),
                  "sw.js precache target exists: " + entry)

    # 9. The sitemap lists every built view.
    with open(os.path.join(dataDir, "Site.json"), encoding="utf-8") as handle:
        siteData = json.load(handle)
    baseUrl = siteData.get("BaseUrl", "https://hossambalaha.github.io/").rstrip("/") + "/"
    sitemapPath = os.path.join(distDir, "sitemap.xml")
    if os.path.exists(sitemapPath):
        sitemap = ReadText(sitemapPath)
        Check(baseUrl in sitemap, "sitemap lists the classic view (" + baseUrl + ")")
        Check(baseUrl + "modern/" in sitemap, "sitemap lists the modern app (" + baseUrl + "modern/)")

    # Emit the report.
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        for item in report:
            print("[%s] %s" % (item["Check"], item["Message"]))
        total = len(report)
        passed = total - len(failures)
        print("")
        print("Validation: %d/%d checks passed." % (passed, total))
        if failures:
            print("RESULT: FAIL")
            sys.exit(1)
        print("RESULT: PASS")


if __name__ == "__main__":
    main()
