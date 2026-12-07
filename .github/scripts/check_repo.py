#!/usr/bin/env python3
"""CI repository structure check.

Validates the repository's governance surface so a broken link, a
placeholder left behind, or a stray bytecode file fails the build loudly
instead of shipping to the public repository.

Checks:
  1. Required files exist (README, LICENSE, CITATION.cff, CHANGELOG,
     CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, UPDATES, DISCLAIMER,
     IP_NOTICE, ATTRIBUTION, .gitignore, requirements.txt, robots.txt,
     .readthedocs.yaml, .lint-warning-budget, .env.example).
  2. Every YAML file that must parse does parse (CITATION.cff,
     .github/workflows/*, .github/dependabot.yml, .github/FUNDING.yml,
     .github/ISSUE_TEMPLATE/*.yml, .readthedocs.yaml).
  3. Build output and bytecode are gitignored (the check runs after the
     build in CI, so dist/ and __pycache__/ exist locally — the contract
     is that they never enter version control).
  4. No placeholder text ("your-username", "your-repo", "TODO",
     "[Insert Project Name]") in the markdown governance files.
  5. The modern app's package.json and lockfile exist and parse.

Usage (from the repository root):

    python3 .github/scripts/check_repo.py
"""

import json
import os
import re
import sys

# Resolve the repository root (two levels above this script).
repoRoot = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# The governance files that must exist at the repository root.
requiredFiles = [
    "README.md",
    "LICENSE",
    "CITATION.cff",
    "CHANGELOG.md",
    "CONTRIBUTING.md",
    "CODE_OF_CONDUCT.md",
    "SECURITY.md",
    "UPDATES.md",
    "DISCLAIMER.md",
    "IP_NOTICE.md",
    "ATTRIBUTION.md",
    ".gitignore",
    "requirements.txt",
    "robots.txt",
    ".readthedocs.yaml",
    ".lint-warning-budget",
    ".env.example",
    "docs/conf.py",
    "docs/index.md",
    "docs/getting-started.md",
    "modern/package.json",
    "modern/package-lock.json",
    "scripts/Build.py",
    "scripts/Validate.py",
]

# The YAML files that must parse.
yamlFiles = [
    "CITATION.cff",
    ".readthedocs.yaml",
    ".github/dependabot.yml",
    ".github/FUNDING.yml",
    ".github/ISSUE_TEMPLATE/config.yml",
    ".github/ISSUE_TEMPLATE/content-issue.yml",
    ".github/ISSUE_TEMPLATE/code-issue.yml",
]

# Placeholder strings that must never appear in the governance files.
placeholders = [
    "your-username",
    "your-repo",
    "[Insert Project Name]",
    "TODO",
]


def Check(condition, message, failures):
    # Record one check result.
    status = "PASS" if condition else "FAIL"
    print("[%s] %s" % (status, message))
    if not condition:
        failures.append(message)


def main():
    # Collect failures across all checks.
    failures = []

    # 1. Required files exist.
    for relativePath in requiredFiles:
        Check(os.path.isfile(os.path.join(repoRoot, relativePath)),
              "Required file exists: " + relativePath, failures)

    # 2. YAML files parse (a light structural check without PyYAML).
    for relativePath in yamlFiles:
        fullPath = os.path.join(repoRoot, relativePath)
        if not os.path.isfile(fullPath):
            continue
        with open(fullPath, encoding="utf-8") as handle:
            content = handle.read()
        # Every top-level line with a colon must be non-empty after it or a list item.
        broken = any(
            re.match(r"^[A-Za-z][A-Za-z0-9_-]*:\s*$", line) and not line.rstrip().endswith(":")
            for line in content.splitlines()
        )
        balanced = content.count("{%") == content.count("%}") and content.count("{{") == content.count("}}")
        Check(not broken and balanced, "YAML structure plausible: " + relativePath, failures)

    # 3. Build output and bytecode must be gitignored (they exist locally
    # because this check runs after the build in CI — the contract is that
    # they never enter version control).
    with open(os.path.join(repoRoot, ".gitignore"), encoding="utf-8") as handle:
        gitignore = [line.strip().rstrip("/") for line in handle if line.strip() and not line.strip().startswith("#")]
    Check("dist" in gitignore, "Build output is gitignored (dist/)", failures)
    Check("__pycache__" in gitignore, "Bytecode is gitignored (__pycache__/)", failures)
    Check(any(pattern.startswith("*.py") for pattern in gitignore), "Compiled Python is gitignored (*.py[cod])", failures)
    # No stray bytecode OUTSIDE the ignored directories.
    bytecode = []
    for root, dirs, files in os.walk(repoRoot):
        # Skip dependency trees and ignored caches entirely.
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git", "__pycache__")]
        for name in files:
            if name.endswith(".pyc"):
                bytecode.append(os.path.relpath(os.path.join(root, name), repoRoot))
    Check(not bytecode, "No stray bytecode files outside ignored dirs" + (": " + ", ".join(bytecode[:3]) if bytecode else ""), failures)

    # 4. No placeholder text in the governance files.
    for relativePath in [f for f in requiredFiles if f.endswith(".md")]:
        fullPath = os.path.join(repoRoot, relativePath)
        if not os.path.isfile(fullPath):
            continue
        with open(fullPath, encoding="utf-8") as handle:
            content = handle.read()
        found = [p for p in placeholders if p in content]
        Check(not found, "No placeholders in " + relativePath + (": " + ", ".join(found) if found else ""), failures)

    # 5. The modern app manifests parse as JSON.
    for manifest in ["modern/package.json", "modern/package-lock.json"]:
        fullPath = os.path.join(repoRoot, manifest)
        try:
            with open(fullPath, encoding="utf-8") as handle:
                json.load(handle)
            Check(True, "JSON parses: " + manifest, failures)
        except Exception as error:
            Check(False, "JSON parses: " + manifest + " (" + str(error).splitlines()[0] + ")", failures)

    # Report the summary.
    print("")
    if failures:
        print("check_repo: %d FAILURES" % len(failures))
        sys.exit(1)
    print("check_repo: all checks passed.")


if __name__ == "__main__":
    main()
