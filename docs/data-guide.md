# Data guide — editing the CV content

All list-based CV content lives in `data/*.json`. Edit the JSON, run
`bash scripts/Test.sh` (or let CI do it), and both views update. Nothing in
the HTML ever needs to be touched for these sections.

## The data files

| File | Contents | Entry keys |
| --- | --- | --- |
| `Papers.json` | Published journal articles | `Title`, `Venue`, `Time`, `Links` |
| `ConferencePapers.json` | Published conference papers | same as papers |
| `BookChapters.json` | Published book chapters | same as papers |
| `Books.json` | Authored books | same as papers |
| `ConferenceTalks.json` | Conferences & talks | `Title`, `Venue`, `Descriptions`, `LinkBlockUrl`, `LinkBlockLabel` |
| `Projects.json` | Codes & datasets | `Title`, `IconVariant`, `Icon`, `Badge`, `Links`, `Description`, `TitleHasHeaderClass` |
| `Certifications.json` | Recent certifications | `Title`, `Issuer`, `TimeBlocks`, `Separated` |
| `CareerCertifications.json` | Career exams (TOEFL/GRE/…) | `Title`, `Issuer`, `Time` |
| `Skills.json` | Skills & Tools categories | `Category`, `Icon`, `Items[]` |
| `ScholarRankings.json` | Top-1000 table | `Title`, `Intro`, `Stats`, `Rows` |
| `ScholarStats.json` | Google Scholar numbers | `Citations`, `HIndex`, `I10Index`, `Updated`, `HeaderLine` |
| `Profile.json` | Bio, experience, education, awards, socials | see below |
| `Site.json` | Base URL and view names | `BaseUrl`, `SiteName`, … |

## Edit the skills & tools

`data/Skills.json` drives the modern app's **Skills & Tools** page, the
command palette, the search corpus, the Word export's skills section, and
the build-time SEO snapshot. Each entry is one category:

```json
{
  "Category": "AI & Machine Learning",
  "Icon": "brain",
  "Items": ["PyTorch", "TensorFlow / Keras", "Explainable AI (XAI)"]
}
```

The `Icon` key maps to a react-icons glyph on the page (code, brain, chart,
microscope, palette, server, mobile, book, gear, teacher). Add or remove
items freely — `tools/CheckData.py` verifies that every category carries a
non-empty, non-empty-string item list.

## Add a journal paper

Insert a new object at the **top** of `data/Papers.json` (lists are newest
first):

```json
{
  "Kind": "Published-Papers",
  "Title": "A Digital Twin Framework for HER2 Amplification Assessment in Breast Cancer",
  "Venue": "Bioengineering (MDPI)",
  "Time": "Published: December, 2026",
  "Links": [
    {
      "Label": "DOI",
      "Url": "https://doi.org/10.3390/bioengineering13121437",
      "DisplayText": "https://doi.org/10.3390/bioengineering13121437"
    }
  ]
}
```

Rebuild, and the paper appears as the first entry in the classic view's
Published Journal Articles **and** the modern app's Publications → Journal
Articles tab (with its year available in the year filter automatically).

## Add a certification with a PDF

1. Drop the certificate PDF into `assets/certifications/`.
2. Add the entry at the top of `data/Certifications.json`:

```json
{
  "Title": "Using Snapp for Peer Review",
  "Issuer": "Discover Oncology (Springer Nature)",
  "TimeBlocks": [
    { "Text": "Completed: October 16, 2026" },
    { "Text": "Certification:", "Url": "assets/certifications/My Certificate.pdf", "LinkLabel": "Open or Download" }
  ],
  "Separated": false
}
```

The build auto-discovers every file in `assets/certifications/` and adds it
to the service worker's offline precache list — nothing else to update.

## Update the citation metrics

Edit `data/ScholarStats.json`. The `Citations`, `HIndex`, `I10Index`,
`Updated`, and `HeaderLine` values are injected into every place they appear
(the classic header, both biographies, the meta descriptions, and the modern
app's Overview page) through build tokens — one edit updates them all.

```{warning}
The **Top-1000 statistics bar** (89 publications / 1,824 citations / 28 h-index
/ 35 i10) in `data/ScholarRankings.json` is deliberately NOT the same source
as `ScholarStats.json`: it reflects the Scholarly Index snapshot (October
2026 edition) with its own certificates. Update it only when a new edition
is published.
```

## The Profile.json shape

`Profile.json` feeds the modern app's Overview, Biography, Awards,
Experience, and Contact pages:

- `Summary`, `Biography`, `LongBiography[]` — the three narrative forms.
- `Experience[]`, `Education[]` — `Title`, `Org`, `Time`, `Bullets[]`.
- `Awards[]` — same shape as experience entries.
- `Contact[]`, `Socials[]` — contact lines and the 20 profile links.

The classic view keeps its own static copy of these sections in
`templates/OldView.html` (kept as-is by design); the biographies' citation
numbers are still token-driven from `ScholarStats.json` in both places.

## Validate while you edit

```console
$ python3 tools/CheckData.py     # per-entry field checks (all data files)
$ python3 scripts/Validate.py    # full build checks (run scripts/Build.py first)
```

CI runs both on every pull request; a red check blocks the deploy.

## What stays in the templates?

Sections that are not list-like — the header, the experience/education
narratives in the classic view, the YouTube courses table, the peer-review
journals, the photo galleries — still live in `templates/OldView.html`. Edit
them there directly; only the marker blocks (`<!-- DATA:… -->`) are
build-managed.
