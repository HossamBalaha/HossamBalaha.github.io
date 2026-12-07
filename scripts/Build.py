#!/usr/bin/env python3
"""Build the online CV pages from the data files and view templates.

Usage:
    python3 scripts/Build.py            # build all views into dist/
    python3 scripts/Build.py --view old # build only the classic view
    python3 scripts/Build.py --view new # build only the modern view
    python3 scripts/Build.py --no-minify  # skip JS/CSS minification

The build:
  1. Loads every list-based section from data/*.json.
  2. Renders each section through scripts/Renderers.py.
  3. Fills the templates (templates/OldView.html, templates/NewView.html).
  4. Resolves {{Scholar:...}} and {{View:...}} tokens.
  5. Writes the deployable site into dist/ (assets + root files).
  6. Patches the service worker cache manifest (dist/sw.js).
  7. Regenerates dist/sitemap.xml for both views.
  8. Re-minifies assets/js/scripts.js and assets/css/styles.css when the
     source files are newer than their .min builds (requires npx; falls
     back to copying the readable source when minifiers are unavailable).
"""

import argparse
import datetime
import json
import os
import re
import shutil
import subprocess
import sys

# Make the sibling renderers importable from any working directory.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import Renderers  # noqa: E402

# Locate the project root (the parent of the scripts directory).
projectRoot = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dataDir = os.path.join(projectRoot, "data")
templatesDir = os.path.join(projectRoot, "templates")
distDir = os.path.join(projectRoot, "dist")

# View files copied verbatim from the project root into dist/.
RootFiles = [
    "export-worker.js",
    "favicon.ico",
    "manifest.json",
    "browserconfig.xml",
    "robots.txt",
    "site.webmanifest",
    "available-for.json",
]


def LoadJson(fileName):
    # Load and return a JSON data file from the data directory.
    path = os.path.join(dataDir, fileName)
    with open(path, "r", encoding="utf-8") as handle:
        return json.load(handle)


def ReadFile(path):
    # Read a whole file as UTF-8 text.
    with open(path, "r", encoding="utf-8") as handle:
        return handle.read()


def WriteFile(path, content):
    # Write text content to a file, creating parent directories.
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(content)


def FillMarkers(templateHtml, dataFiles, markerName, fileName):
    # Replace one DATA marker block with its rendered section HTML.
    pattern = re.compile(
        r"(^[ \t]*)<!-- DATA:" + markerName + r":START -->.*?<!-- DATA:" + markerName + r":END -->\n?",
        re.MULTILINE | re.DOTALL,
    )
    match = pattern.search(templateHtml)
    if not match:
        raise SystemExit("Marker missing from template: " + markerName)
    entries = LoadJson(fileName)
    rendered = Renderers.MarkerRenderers[markerName](entries)
    return pattern.sub(lambda m: m.group(1) + rendered + "\n", templateHtml, count=1)


def FillTokens(html, tokens):
    # Resolve every {{Token}} placeholder in the template.
    for token, value in tokens.items():
        html = html.replace("{{" + token + "}}", value)
    return html


def BuildView(siteData, scholarStats):
    # Build the classic view and return (fileName, html).
    templatePath = os.path.join(templatesDir, "OldView.html")
    if not os.path.exists(templatePath):
        raise SystemExit("Template not found: " + templatePath)
    html = ReadFile(templatePath)

    # Fill every list-based section from its data file.
    for markerName, fileName in Renderers.MarkerDataFiles.items():
        html = FillMarkers(html, dataDir, markerName, fileName)

    # Derive the view tokens: the classic page links to the React app
    # (built separately into dist/modern/ by `npm --prefix modern run build`).
    baseUrl = siteData.get("BaseUrl", "https://hossambalaha.github.io/").rstrip("/") + "/"
    otherLabel = siteData.get("NewViewName", "Modern App")
    viewTokens = {
        "View:Url": baseUrl,
        # Relative on purpose: works on localhost previews and on GitHub Pages.
        "View:OtherUrl": "modern/",
        "View:OtherLabel": otherLabel,
        "View:SwitcherTitle": "Switch to the " + otherLabel.lower() + " design",
        "View:SwitcherAriaLabel": "Switch to the " + otherLabel.lower() + " design",
        "View:SwitcherLabel": otherLabel,
    }

    # Resolve the scholar statistics tokens.
    scholarTokens = {
        "Scholar:HeaderLine": scholarStats.get("HeaderLine", ""),
        "Scholar:Citations": scholarStats.get("Citations", ""),
        "Scholar:HIndex": scholarStats.get("HIndex", ""),
        "Scholar:I10Index": scholarStats.get("I10Index", ""),
        "Scholar:Updated": scholarStats.get("Updated", ""),
    }

    # Fill tokens and verify nothing was left unresolved.
    html = FillTokens(html, viewTokens)
    html = FillTokens(html, scholarTokens)
    leftover = re.findall(r"\{\{[A-Za-z0-9:]+\}\}", html)
    if leftover:
        raise SystemExit("Unresolved tokens in the classic view: " + ", ".join(sorted(set(leftover))))

    # The classic view is always the site root page.
    return "index.html", html


def MinifyAssets():
    # Re-minify scripts.js and styles.css when the readable sources changed.
    pairs = [
        (os.path.join(projectRoot, "assets", "js", "scripts.js"),
         os.path.join(projectRoot, "assets", "js", "scripts.min.js"),
         ["npx", "--yes", "terser", "--compress", "--mangle", "--comments", "false", "-o"]),
        (os.path.join(projectRoot, "assets", "css", "styles.css"),
         os.path.join(projectRoot, "assets", "css", "styles.min.css"),
         ["npx", "--yes", "clean-css-cli", "-o"]),
    ]
    for source, target, command in pairs:
        if not os.path.exists(source):
            continue
        needsUpdate = (
            not os.path.exists(target)
            or os.path.getmtime(source) > os.path.getmtime(target)
        )
        if not needsUpdate:
            continue
        try:
            # Run the external minifier for a production-grade output.
            subprocess.run(command + [target, source], check=True, capture_output=True, timeout=300)
            print("Minified " + os.path.basename(source) + " -> " + os.path.basename(target))
        except Exception as error:
            # Fall back to shipping the readable source so builds never break.
            shutil.copyfile(source, target)
            print("WARNING: minifier unavailable (" + str(error).splitlines()[0] + "); copied readable source instead.")


def PatchServiceWorker(distPath, viewFiles):
    # Patch the built service worker: bump the cache version, list the view
    # files, and auto-discover every certification PDF.
    swPath = os.path.join(distPath, "sw.js")
    sw = ReadFile(swPath)
    buildStamp = datetime.datetime.now().strftime("cv-build-%Y%m%d-%H%M%S")
    sw = re.sub(r'const CACHE_VERSION = "[^"]*";', 'const CACHE_VERSION = "' + buildStamp + '";', sw, count=1)
    # Add the React app entry to the app-shell precache list (the modern
    # view lives at modern/ and its hashed assets cache lazily on first visit).
    precache = ["./modern/", "./modern/index.html"]
    for entry in precache:
        if entry not in sw:
            sw = sw.replace('"./index.html",', '"./index.html",\n  "' + entry + '",', 1)
    # Regenerate the certification PDF list from the built assets folder.
    certsDir = os.path.join(distPath, "assets", "certifications")
    certFiles = []
    if os.path.isdir(certsDir):
        for name in sorted(os.listdir(certsDir)):
            if name.lower().endswith((".pdf", ".jpg", ".jpeg", ".png")):
                certFiles.append("assets/certifications/" + name)
    certList = ",\n  ".join(json.dumps(name, ensure_ascii=False) for name in certFiles)
    sw = re.sub(r"const CERT_PDFS = \[.*?\];", "const CERT_PDFS = [\n  " + certList + "\n];", sw, count=1, flags=re.DOTALL)
    # Cache navigation responses under their actual URL (both views offline).
    sw = sw.replace(
        'cache.put("./index.html", copy).catch(function () {',
        'cache.put(req.url, copy).catch(function () {',
        1,
    )
    sw = sw.replace(
        'return caches.match("./index.html").then(function (cached) {',
        'return caches.match(req).then(function (cached) {\n            return cached || caches.match("./index.html");',
        1,
    )
    WriteFile(swPath, sw)
    return len(certFiles)


def GenerateSitemap(distPath, siteData, viewFiles):
    # Generate a fresh sitemap.xml covering every view.
    baseUrl = siteData.get("BaseUrl", "https://hossambalaha.github.io/").rstrip("/") + "/"
    today = datetime.date.today().isoformat()
    urls = []
    for viewFile in viewFiles:
        location = baseUrl if viewFile == "index.html" else baseUrl + viewFile
        urls.append(
            "  <url>\n"
            "    <loc>" + location + "</loc>\n"
            "    <lastmod>" + today + "</lastmod>\n"
            "    <changefreq>weekly</changefreq>\n"
            "    <priority>" + ("1.0" if viewFile == "index.html" else "0.8") + "</priority>\n"
            "  </url>"
        )
    sitemap = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls) + "\n"
        "</urlset>\n"
    )
    WriteFile(os.path.join(distPath, "sitemap.xml"), sitemap)


def CopyAssets():
    # Copy the assets folder and the root files into the dist folder.
    assetsSource = os.path.join(projectRoot, "assets")
    assetsTarget = os.path.join(distDir, "assets")
    if os.path.exists(assetsTarget):
        shutil.rmtree(assetsTarget)
    shutil.copytree(assetsSource, assetsTarget)
    for fileName in RootFiles:
        source = os.path.join(projectRoot, fileName)
        if os.path.exists(source):
            shutil.copyfile(source, os.path.join(distDir, fileName))
    # The service worker source is patched after copying into dist/.
    swSource = os.path.join(projectRoot, "sw.js")
    if os.path.exists(swSource):
        shutil.copyfile(swSource, os.path.join(distDir, "sw.js"))


def main():
    # Parse the command line arguments.
    parser = argparse.ArgumentParser(description="Build the classic online CV view.")
    parser.add_argument("--no-minify", action="store_true", help="skip asset minification")
    args = parser.parse_args()

    # Load the site configuration and scholar statistics.
    siteData = LoadJson("Site.json")
    scholarStats = LoadJson("ScholarStats.json")

    # Re-minify the readable asset sources before copying them.
    if not args.no_minify:
        MinifyAssets()

    # Copy the static payload before writing the rendered view.
    CopyAssets()

    # Remove stale legacy view files left by earlier builds (files only —
    # dist/modern/ is the React app and must never be touched here).
    for staleFile in ["classic.html", "modern.html"]:
        stalePath = os.path.join(distDir, staleFile)
        if os.path.isfile(stalePath):
            os.remove(stalePath)
            print("Removed stale view file: dist/" + staleFile)

    # Build the classic view as the site root page.
    viewFiles = ["index.html"]
    fileName, html = BuildView(siteData, scholarStats)
    WriteFile(os.path.join(distDir, fileName), html)
    built = [(fileName, len(html))]

    # Patch the service worker and regenerate the sitemap (the classic root
    # page plus the React app entry at modern/).
    certCount = PatchServiceWorker(distDir, viewFiles)
    GenerateSitemap(distPath=distDir, siteData=siteData, viewFiles=["index.html", "modern/"])

    # Report the build summary.
    print("")
    print("Build summary (classic view)")
    for fileName, size in built:
        print("  classic view -> dist/%s (%d KB)" % (fileName, size // 1024))
    print("  Service worker patched with %d certificate files." % certCount)
    print("  Sitemap generated for: index.html, modern/")
    print("Note: build the React app separately with: npm --prefix modern run build")
    print("Done. Open dist/index.html or run scripts/Serve.py to preview.")


if __name__ == "__main__":
    main()
