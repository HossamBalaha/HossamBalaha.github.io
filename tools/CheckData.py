#!/usr/bin/env python3
"""Data quality linter for the CV data files.

Per-entry field checks over data/*.json — the contract that scripts/Build.py
(classic view) and the React app (modern view) both assume. Runs standalone
(`python3 tools/CheckData.py`) and complements scripts/Validate.py, which
checks the rendered build instead of the raw entries.

Checks:
  1. Every data file parses and is a list (or an object for the singletons).
  2. Every list entry carries its required fields, non-empty.
  3. Every certificate/asset path referenced by an entry exists on disk.
  4. Every external URL has a plausible scheme (https or mailto).
Exit code 0 = clean; 1 = violations found.
"""

import json
import os
import sys

# Resolve the repository root (the parent of the tools directory).
repoRoot = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dataDir = os.path.join(repoRoot, "data")

# Per-file field contracts: every listed field must exist and be non-empty.
listContracts = {
    "Papers.json": ["Title", "Venue", "Time"],
    "ConferencePapers.json": ["Title", "Venue", "Time"],
    "BookChapters.json": ["Title", "Venue", "Time"],
    "Books.json": ["Title", "Venue", "Time"],
    "ConferenceTalks.json": ["Title", "Venue"],
    "Projects.json": ["Title"],
    "Certifications.json": ["Title", "Issuer"],
    "CareerCertifications.json": ["Title", "Issuer", "Time"],
    "Skills.json": ["Category", "Items"],
}

violations = []


def Violate(message):
    # Record one violation.
    print("[FAIL] " + message)
    violations.append(message)


def CheckFile(fileName, requiredFields):
    # Lint one list-based data file.
    path = os.path.join(dataDir, fileName)
    try:
        with open(path, encoding="utf-8") as handle:
            entries = json.load(handle)
    except Exception as error:
        Violate(fileName + " does not parse: " + str(error).splitlines()[0])
        return
    if not isinstance(entries, list):
        Violate(fileName + " is not a JSON array")
        return
    for index, entry in enumerate(entries):
        # Required fields must exist and be non-empty strings.
        for field in requiredFields:
            value = str(entry.get(field, "") or "").strip()
            if not value:
                Violate(fileName + " entry #" + str(index) + " misses " + field + " (" + str(entry.get("Title", ""))[:60] + ")")
        # Certificate and asset paths must resolve on disk.
        for link in entry.get("Links", []):
            url = link.get("Url", "")
            CheckUrl(url, fileName + " entry #" + str(index))
        for block in entry.get("TimeBlocks", []):
            if "Url" in block:
                CheckUrl(block["Url"], fileName + " entry #" + str(index))
        if entry.get("LinkBlockUrl"):
            CheckUrl(entry["LinkBlockUrl"], fileName + " entry #" + str(index))
        # Project links must carry accessible labels.
        if fileName == "Projects.json":
            for link in entry.get("Links", []):
                if not str(link.get("AriaLabel", "")).strip():
                    Violate(fileName + " entry '" + entry.get("Title", "")[:40] + "' has a link without an AriaLabel")
        # Skill categories must carry a non-empty list of non-empty items.
        if fileName == "Skills.json":
            items = entry.get("Items")
            label = str(entry.get("Category", ""))[:40]
            if not isinstance(items, list) or not items:
                Violate(fileName + " category '" + label + "' has no Items")
            else:
                for item in items:
                    if not str(item or "").strip():
                        Violate(fileName + " category '" + label + "' has an empty item")
    print("[PASS] " + fileName + ": " + str(len(entries)) + " entries checked")


def CheckUrl(url, context):
    # Local paths must exist; external URLs must use a safe scheme.
    if not url:
        Violate(context + " has an empty URL")
        return
    if url.startswith(("http://", "https://", "mailto:")):
        return
    # A relative asset path: verify it exists in the repository tree.
    cleanPath = url.replace("%20", " ")
    if not os.path.exists(os.path.join(repoRoot, cleanPath)):
        Violate(context + " references a missing file: " + url)


def main():
    # Lint every list-based data file against its contract.
    for fileName, fields in listContracts.items():
        CheckFile(fileName, fields)

    # Lint the singletons: the scholar stats and the site configuration.
    for singleton, required in [
        ("ScholarStats.json", ["Citations", "HIndex", "I10Index", "Updated", "HeaderLine"]),
        ("Site.json", ["SiteName", "BaseUrl"]),
    ]:
        path = os.path.join(dataDir, singleton)
        try:
            with open(path, encoding="utf-8") as handle:
                payload = json.load(handle)
            missing = [field for field in required if not str(payload.get(field, "") or "").strip()]
            if missing:
                Violate(singleton + " misses: " + ", ".join(missing))
            else:
                print("[PASS] " + singleton + ": fields present")
        except Exception as error:
            Violate(singleton + " does not parse: " + str(error).splitlines()[0])

    # Report the summary.
    print("")
    if violations:
        print("CheckData: %d violations." % len(violations))
        sys.exit(1)
    print("CheckData: all data files are clean.")


if __name__ == "__main__":
    main()
