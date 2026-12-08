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
  3. No tracked bytecode (__pycache__/, *.pyc) — queries the git index
     directly so locally generated build artifacts never cause false
     positives; falls back to a recursive filesystem scan only when git
     is unavailable.
  4. No placeholder text ("your-username", "your-repo", "TODO") in the
     markdown governance files.

Usage (from the repository root):

    python3 .github/scripts/check_repo.py
"""

import re
import subprocess
import sys
from pathlib import Path

# The repository root (two levels above this script).
root = Path(__file__).resolve().parents[2]

# The governance files every release must carry.
requiredFiles = [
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
placeholderTargets = [
  "README.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "DISCLAIMER.md",
  "UPDATES.md",
]

# The placeholder patterns that must never appear in a shipped file.
placeholderPatterns = [
  r"your-username",
  r"your-repo",
  r"your-project",
  r"<insert ",
  r"\bTODO\b",
]

# Track failures so every problem is reported in one pass.
failures = []


def Fail(message):
  """Record one failure line."""
  # Append the formatted message to the shared failure list.
  failures.append(message)


# 1. Required files.
for name in requiredFiles:
  if not (root / name).is_file():
    Fail("missing required file: " + name)

# 2. YAML validity (PyYAML may be absent in minimal environments; the
#    check then degrades gracefully with an informational note).
try:
  import yaml  # type: ignore

  haveYaml = True
except ImportError:
  haveYaml = False
  print("note: PyYAML not installed — YAML files are not parsed.")

if (haveYaml):
  # Collect all workflow YAML files from the workflows directory.
  yamlTargets = list((root / ".github" / "workflows").glob("*.yml"))

  # Add optional top-level governance YAML files if they exist.
  for extra in [".github/dependabot.yml", ".github/FUNDING.yml", "CITATION.cff"]:
    if ((root / extra).is_file()):
      yamlTargets.append(root / extra)

  # Include issue template YAML files.
  yamlTargets += list((root / ".github" / "ISSUE_TEMPLATE").glob("*.yml"))

  # Parse each target and record any syntax errors.
  for path in yamlTargets:
    try:
      with open(path, encoding="utf-8") as handle:
        yaml.safe_load(handle)
    except Exception as error:  # noqa: BLE001
      Fail("invalid YAML in " + str(path.relative_to(root)) + ": " + str(error))

# 3. Tracked bytecode — query the git index, not the filesystem, so that
#    locally generated .pyc files from earlier build steps do not trigger
#    false positives. Falls back to a recursive disk scan only when git
#    is unavailable (e.g., exported tarball without version control).
try:
  # List every file currently staged in the git index.
  result = subprocess.run(
    ["git", "ls-files", "--cached"],
    capture_output=True,
    text=True,
    cwd=root,
    check=True,
  )

  # Flag any indexed path containing __pycache__ or ending in .pyc.
  for line in result.stdout.splitlines():
    if ("__pycache__" in line or line.endswith(".pyc")):
      Fail("tracked bytecode: " + line)
except (subprocess.CalledProcessError, FileNotFoundError):
  # Fallback: recursively scan the working tree when git is absent.
  for pattern in ["**/__pycache__", "**/*.pyc"]:
    for path in root.glob(pattern):
      if (".git" in path.parts):
        continue
      Fail("bytecode on disk (git unavailable): " + str(path.relative_to(root)))

# 4. Placeholders in the governance files.
for name in placeholderTargets:
  # Resolve the full path to the governance markdown file.
  path = root / name

  # Skip files that do not exist (already caught by check 1).
  if not (path.is_file()):
    continue

  # Read the entire file content for pattern scanning.
  text = path.read_text(encoding="utf-8")

  # Search for each forbidden placeholder pattern case-insensitively.
  for pattern in placeholderPatterns:
    for match in re.finditer(pattern, text, re.IGNORECASE):
      # Compute the 1-based line number of the match.
      line = text.count("\n", 0, match.start()) + 1
      Fail("placeholder '%s' in %s line %d" % (match.group(0), name, line))

# Report and exit with the right status.
if (failures):
  print("check_repo: FAILED")
  for message in failures:
    print(" - " + message)
  sys.exit(1)

print("check_repo: all governance checks passed.")
