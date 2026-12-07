# UPDATES — CV content change log

## Purpose

This file is the single canonical tracker for CV content updates: new
publications, new certifications, metric changes, conference contributions,
and project releases. Code changes are tracked in
[CHANGELOG.md](CHANGELOG.md); this file tracks **what changed in the CV
itself** and which data file it landed in.

## Single-writer policy

- This file is edited **only** by the primary maintainer (Hossam Magdy
  Balaha). Every official content update is recorded here.
- **Contributors:** open a GitHub issue or a pull request proposing the
  content change; the maintainer merges it and adds the matching entry
  below.
- A PR that changes CV content should include the corresponding entry under
  **Closed** (or a proposed **Open** entry) so the tracker and the data
  never drift apart.

## Workflow

1. Edit the data file (`data/*.json`) — see the
   [data guide](docs/data-guide.md).
2. Add the matching entry to this file under **Closed**.
3. Run `bash scripts/Test.sh` — a green gate deploys both views.

## Open

- *Nothing pending.*

## Closed

### December 2026

- **Metrics**: Google Scholar updated to **3,000+ citations, H-Index 30,
  i10-Index 65** (until December 6, 2026). One edit in
  `data/ScholarStats.json` updated the header, both biographies, the meta
  descriptions, and the modern app's Overview.
- **New journal paper**: *A Digital Twin Framework for HER2 Amplification
  Assessment in Breast Cancer: AI-Driven Spatial Modelling with
  Hypothesis-Generating Clinical Analytics* — Bioengineering (MDPI),
  DOI [10.3390/bioengineering13121437](https://doi.org/10.3390/bioengineering13121437).
  First entry in `data/Papers.json`.
- **Two liver-fibrosis conferences** added to `data/ConferenceTalks.json`:
  the **36th Annual Congress of the IAP – Arab Division** (Alexandria,
  Egypt, October 24–26, 2025) and the **1st African Congress on Digital
  Pathology** (Marrakesh, Morocco, April 18–20, 2025), both presenting the
  Masson's Trichrome virtual-staining work (Diagnostics, MDPI).
- **New book**: *Statistical Inference for Artificial Intelligence
  Experiments: Volume 1: Foundations of Data and Assumption Checking*
  (Amazon KDP, 2026) with the paperback, hardcover, companion-site, and
  repository links. First entry in `data/Books.json`.
- **New projects**: **Praxam** (the local-first polyglot IDE) and
  **AnatoLab** (the 3D anatomy study environment) joined
  `data/Projects.json`; the retired *pytorch-vit-xai-pipeline* was replaced
  by the *Advanced Vision Architecture Classification and Analysis
  Pipeline*.
- **Nine new certifications** in `data/Certifications.json`: the eight
  Discover Oncology (Springer Nature) editorial training courses and the
  ICPR 2026 Certificate of Poster Presentation.
- **The Top 2% Scientists 2026 award** entry now links its Stanford /
  TOPSCINET certificate PDF.
- **Two dead certificate links removed** (the Google/Kaggle intensive
  images, 404 on the live site too); the course entries stay.
