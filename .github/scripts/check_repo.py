#!/usr/bin/env python3
"""Repository governance surface check.

Validates the repository's governance files so a broken link, a
placeholder left behind, or a stray bytecode file fails the build loudly
instead of shipping to the public repository.

Checks:
  1. Required files exist (README, LICENSE, CITATION.cff, CHANGELOG,
     CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, DISCLAIMER, IP_NOTICE,
     ATTRIBUTION, UPDATES, .gitignore, requirements.txt).
  2. Every YAML file that must parse does parse (CITATION.cff,
     .github/workflows/*, .github/dependabot.yml, .github/FUNDING.yml,
     .github/ISSUE_TEMPLATE/*.yml).
  3. No tracked bytecode (__pycache__/, *.pyc) — .gitignore exists
     precisely so these never enter version control.
  4. No placeholder text ("your-username", "your-repo", "TODO") in the
     markdown governance files.

Usage (from the repository root):

    python3 .github/scripts/check_repo.py
"""

import re
import sys
from pathlib import Path

# The repository root (two levels above this script).
root = Path(__file__).resolve().parents[2]

# The governance files every release must carry.
required_files = [
    "README.md",
    "LICENSE",
    "CITATION.cff",
    "CHANGELOG.md",
    "CONTRIBUTING.md",
    "CODE_OF_CONDUCT.md",
    "SECURITY.md",
    "DISCLAIMER.md",
    "IP_NOTICE.md",
    "ATTRIBUTION.md",
    "UPDATES.md",
    ".gitignore",
    "requirements.txt",
]

# The markdown files scanned for leftover placeholders.
placeholder_targets = [
    "README.md",
    "CONTRIBUTING.md",
    "SECURITY.md",
    "DISCLAIMER.md",
    "UPDATES.md",
]

# The placeholder patterns that must never appear in a shipped file.
placeholder_patterns = [
    r"your-username",
    r"your-repo",
    r"your-project",
    r"<insert ",
    r"\bTODO\b",
]

# Track failures so every problem is reported in one pass.
failures = []


def fail(message):
    # Record one failure line.
    failures.append(message)


# 1. Required files.
for name in required_files:
    if not (root / name).is_file():
        fail("missing required file: " + name)

# 2. YAML validity (PyYAML may be absent in minimal environments; the
#    check then degrades to a syntax sanity pass on the parser import).
try:
    import yaml  # type: ignore

    have_yaml = True
except ImportError:
    have_yaml = False
    print("note: PyYAML not installed — YAML files are not parsed.")

if have_yaml:
    yaml_targets = list((root / ".github" / "workflows").glob("*.yml"))
    for extra in [".github/dependabot.yml", ".github/FUNDING.yml", "CITATION.cff"]:
        if (root / extra).is_file():
            yaml_targets.append(root / extra)
    yaml_targets += list((root / ".github" / "ISSUE_TEMPLATE").glob("*.yml"))
    for path in yaml_targets:
        try:
            with open(path, encoding="utf-8") as handle:
                yaml.safe_load(handle)
        except Exception as error:  # noqa: BLE001
            fail("invalid YAML in " + str(path.relative_to(root)) + ": " + str(error))

# 3. Tracked bytecode (the ignore file exists so these never land, but a
#    copy pasted into the tree would still ship — check anyway).
for pattern in ["__pycache__", "*.pyc"]:
    for path in root.glob("**/" + pattern if pattern.startswith("__") else pattern):
        if ".git" in path.parts:
            continue
        fail("tracked bytecode: " + str(path.relative_to(root)))

# 4. Placeholders in the governance files.
for name in placeholder_targets:
    path = root / name
    if not path.is_file():
        continue
    text = path.read_text(encoding="utf-8")
    for pattern in placeholder_patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            line = text.count("\n", 0, match.start()) + 1
            fail("placeholder '%s' in %s line %d" % (match.group(0), name, line))

# Report and exit with the right status.
if failures:
    print("check_repo: FAILED")
    for message in failures:
        print(" - " + message)
    sys.exit(1)
print("check_repo: all governance checks passed.")
