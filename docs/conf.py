"""Sphinx configuration for the online CV documentation.

The pages are plain Markdown parsed by MyST and rendered with the Furo
theme. See requirements.txt for the pinned toolchain and .readthedocs.yaml
for how ReadTheDocs invokes this build.
"""

# -- Project information -----------------------------------------------------

project = "Hossam Balaha — Online CV"
author = "Hossam Magdy Balaha"
copyright = "© Hossam Magdy Balaha — CC-BY-NC-4.0"

# The version is NOT typed by hand — it is read from the modern app's
# package.json (the same single source of truth the app build follows), so a
# stale hand-typed number can never drift from the shipped app.
import json
import pathlib

try:
    _package = json.loads(
        (pathlib.Path(__file__).resolve().parent.parent / "modern" / "package.json")
        .read_text(encoding="utf-8")
    )
    _package_version = str(_package.get("version", "")).strip()
except Exception:
    _package_version = ""

# The short X.Y version and the full version.
version = _package_version or "1.0.0"
release = _package_version or "1.0.0"

# -- General configuration ---------------------------------------------------

extensions = [
    "myst_parser",
]

# -- MyST (Markdown) options -------------------------------------------------

# Anchor links for the first three heading levels.
myst_heading_anchors = 3

# Keep the extension set minimal — plain Markdown plus core MyST
# directives (the {note}/{tip}/{warning} admonition blocks) covers
# every page.
myst_enable_extensions = []

# -- Options for HTML output --------------------------------------------------

html_theme = "furo"

# The site's visual identity: the teal accent from both views.
html_theme_options = {
    "light_css_variables": {
        "color-brand-primary": "#0f766e",
        "color-brand-content": "#134e4a",
    },
    "dark_css_variables": {
        "color-brand-primary": "#2dd4bf",
        "color-brand-content": "#99f6e4",
    },
}
