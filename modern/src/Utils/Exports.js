// Client-side export utilities for the Export Center.
//
// These builders port the classic view's export tools to the modern app
// and generate everything from the shared JSON data files directly, so no
// DOM scraping is needed. The Word export lives in WordExport.js because it
// pulls in the docx package on demand.

import { BookChapters, ConferencePapers, Papers, Profile, Projects, ScholarStats, Site, Skills } from "@/Data/DataIndex";

// Trigger a browser download for a text payload.
export function DownloadTextFile(FileName, Content, MimeType) {
  const blob = new Blob([Content], { type: MimeType || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = FileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

// Copy text to the clipboard with a legacy fallback.
export async function CopyToClipboard(Text) {
  try {
    await navigator.clipboard.writeText(Text);
    return true;
  } catch {
    // Fall back to the deprecated API when the clipboard permission fails.
    const area = document.createElement("textarea");
    area.value = Text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

// Extract the first DOI from an entry's links.
function FindDoi(Entry) {
  const link = (Entry.Links || []).find((item) => (item.Url || "").includes("doi.org"));
  return link ? link.Url.replace(/^https:\/\/doi\.org\//, "") : "";
}

// Extract the first external URL from an entry's links.
function FindUrl(Entry) {
  const link = (Entry.Links || []).find((item) => (item.Url || "").startsWith("http"));
  return link ? link.Url : "";
}

// Extract the four-digit year from an entry's time text.
function YearOf(Entry) {
  const match = String(Entry.Time || "").match(/(19|20)\d{2}/);
  return match ? match[0] : "";
}

// The shared publication list with type tags, deduplicated by title.
function CollectPublications() {
  const seen = new Set();
  const entries = [];
  for (const [Type, Tag, Entries] of [
    ["article", "Journal Article", Papers],
    ["inproceedings", "Conference Paper", ConferencePapers],
    ["incollection", "Book Chapter", BookChapters],
  ]) {
    for (const entry of Entries) {
      if (seen.has(entry.Title)) {
        continue;
      }
      seen.add(entry.Title);
      entries.push({ ...entry, BibtexType: Type, TypeTag: Tag });
    }
  }
  return entries;
}

// Build the stable anchor slug for one publication title — the id used by
// the publications page cards and the deep links that flash them.
export function PublicationSlug(Title) {
  // Lowercase, strip everything but letters and digits, and cap at 60.
  return String(Title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60);
}

// Build a BibTeX file for every publication.
export function BuildBibTeX() {
  const entries = CollectPublications();
  const lines = entries.map((entry, index) => {
    const year = YearOf(entry);
    const doi = FindDoi(entry);
    const url = FindUrl(entry);
    let entryText = "@" + entry.BibtexType + "{balaha" + year + (index + 1) + ",\n";
    entryText += "  title={" + entry.Title.replace(/\s+/g, " ") + "},\n";
    entryText += "  author={Balaha, Hossam Magdy and others},\n";
    if (entry.BibtexType === "inproceedings") {
      entryText += "  booktitle={" + entry.Venue + "},\n";
    } else if (entry.BibtexType === "incollection") {
      entryText += "  booktitle={" + entry.Venue + "},\n";
    } else {
      entryText += "  journal={" + entry.Venue + "},\n";
    }
    entryText += "  year={" + (year || "n.d.") + "}";
    if (doi) {
      entryText += ",\n  doi={" + doi + "}";
    }
    if (url) {
      entryText += ",\n  url={" + url + "}";
    }
    return entryText + "\n}";
  });
  return lines.join("\n\n") + "\n";
}

// Build an RIS file (importable by Zotero, EndNote, and Mendeley).
export function BuildRIS() {
  const typeMap = { article: "JOUR", inproceedings: "CONF", incollection: "CHAP" };
  return CollectPublications()
    .map((entry) => {
      const year = YearOf(entry);
      const doi = FindDoi(entry);
      const url = FindUrl(entry);
      let ris = "TY  - " + (typeMap[entry.BibtexType] || "JOUR") + "\n";
      ris += "TI  - " + entry.Title.replace(/\s+/g, " ") + "\n";
      ris += "AU  - Balaha, Hossam Magdy\n";
      ris += "T2  - " + entry.Venue + "\n";
      if (year) {
        ris += "PY  - " + year + "\n";
      }
      if (doi) {
        ris += "DO  - " + doi + "\n";
      }
      if (url) {
        ris += "UR  - " + url + "\n";
      }
      ris += "KW  - Artificial Intelligence\n";
      ris += "ER  - \n";
      return ris;
    })
    .join("\n");
}

// Quote a CSV field when it contains separators or quotes.
function CsvField(Text) {
  const value = String(Text || "");
  if (/[",\n]/.test(value)) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}

// Build a CSV table of every publication.
export function BuildPublicationsCSV() {
  const rows = [["Type", "Title", "Venue", "Year", "DOI", "URL"]];
  for (const entry of CollectPublications()) {
    rows.push([entry.TypeTag, entry.Title.replace(/\s+/g, " "), entry.Venue, YearOf(entry), FindDoi(entry), FindUrl(entry)]);
  }
  return rows.map((row) => row.map(CsvField).join(",")).join("\r\n") + "\r\n";
}

// Build a CSV table from an already-filtered set of table rows.
export function BuildCSVFromRows(Rows) {
  const rows = [["Type", "Title", "Venue", "Year", "DOI", "URL"]];
  for (const row of Rows) {
    rows.push([row.Type || "", row.Title || "", row.Venue || "", row.Year || "", row.Doi || "", row.Url || ""]);
  }
  return rows.map((row) => row.map(CsvField).join(",")).join("\r\n") + "\r\n";
}

// Build one BibTeX entry string for a single publication.
export function BuildBibTeXEntry(Entry, TypeTag) {
  const typeMap = { "Journal Article": "article", "Conference Paper": "inproceedings", "Book Chapter": "incollection" };
  const year = YearOf(Entry);
  const doi = FindDoi(Entry);
  const word = String(Entry.Title || "").toLowerCase().match(/[a-z][a-z0-9]+/);
  let entry = "@" + (typeMap[TypeTag] || "article") + "{balaha" + year + (word ? word[0] : "") + ",\n";
  entry += "  title={" + String(Entry.Title || "").replace(/\s+/g, " ") + "},\n";
  entry += "  author={Balaha, Hossam Magdy and others},\n";
  entry += "  journal={" + String(Entry.Venue || "") + "},\n";
  entry += "  year={" + (year || "n.d.") + "}";
  if (doi) {
    entry += ",\n  doi={" + doi + "}";
  }
  return entry + "\n}";
}

// Build one APA-style citation string for a single publication.
// The shared data carries no per-paper author list beyond the owner, so
// the citation follows the single-author + co-authors convention used
// by the site's own citation widget.
export function BuildAPA(Entry) {
  const year = YearOf(Entry) || "n.d.";
  const title = String(Entry.Title || "").replace(/\s+/g, " ").replace(/\.$/, "");
  const venue = String(Entry.Venue || "");
  const doi = FindDoi(Entry);
  return "Balaha, H. M. (" + year + "). " + title + ". " + (venue ? venue + ". " : "") + (doi ? "https://doi.org/" + doi : "").trim();
}

// Build a JSON Resume (https://jsonresume.org/schema) document.
export function BuildJSONResume() {
  const email = (Profile.Contact || []).find((item) => (item.Url || "").startsWith("mailto:"));
  return {
    basics: {
      name: Profile.Name,
      label: Profile.Headline,
      email: email ? email.Url.replace("mailto:", "") : "",
      summary: Profile.Summary,
      website: Site.BaseUrl,
    },
    work: (Profile.Experience || []).map((role) => ({
      position: role.Title,
      name: role.Org,
      startDate: role.Time,
      highlights: (role.Bullets || []).filter(Boolean),
    })),
    education: (Profile.Education || []).map((degree) => ({
      institution: degree.Org,
      studyType: degree.Title,
      startDate: degree.Time,
    })),
    skills: Skills.map((category) => ({
      name: category.Category,
      keywords: category.Items,
    })),
    publications: CollectPublications().map((entry) => ({
      name: entry.Title,
      releaseDate: YearOf(entry),
      publisher: entry.Venue,
      url: FindUrl(entry),
      type: entry.TypeTag,
    })),
    awards: (Profile.Awards || []).map((award) => ({
      title: award.Title,
      awarder: award.Org,
      date: award.Time,
    })),
    meta: {
      generated: new Date().toISOString().slice(0, 10),
      citations: ScholarStats.Citations,
      hIndex: ScholarStats.HIndex,
    },
  };
}

// Build a tailored cover letter from the profile data and the given options.
export function BuildCoverLetter(Options) {  const role = String(Options.TargetRole || "Research and Engineering roles").trim();
  const institution = String(Options.Institution || "your institution").trim();
  const focus = String(Options.Focus || "").trim();
  const highlights = String(Options.Highlight || "").trim();
  const stats = ScholarStats.Citations + " citations (h-index " + ScholarStats.HIndex + ")";
  const publicationCount = Papers.length + ConferencePapers.length + BookChapters.length;

  // Compose the letter from the live profile data.
  const lines = [
    "Dear Hiring Committee,",
    "",
    "I am writing to express my strong interest in " + (role.endsWith("roles") || role.endsWith("positions") ? role : "the " + role + " position") + " at " + institution + ". I am a Ph.D. Candidate and Graduate Teaching Assistant in Bioengineering at the University of Louisville and an Assistant Lecturer at Mansoura University, specializing in explainable artificial intelligence for medical imaging.",
    "",
    "My research program spans computer vision, deep learning, and digital pathology, with " + publicationCount + " peer-reviewed publications and " + stats + ". I have developed AI frameworks for breast cancer grading, liver fibrosis assessment, and HER2 amplification digital twins, published in venues such as Bioengineering (MDPI) and the AAAI Fall Symposium Series. Beyond research, I am an active full-stack engineer: I build and maintain open-source projects with complete documentation, CI/CD pipelines, and live web demos." + (focus ? " My work is especially aligned with " + focus + "." : ""),
    "",
    (highlights ? "A few highlights: " + highlights + "\n\n" : "") +
      "I would welcome the opportunity to discuss how my research and engineering experience can contribute to your team. My complete CV, publication list, and project portfolio are available at " + Site.BaseUrl + ", and my full CV can be downloaded as a Word document from the same page.",
    "",
    "Thank you for your consideration.",
    "",
    "Sincerely,",
    Profile.Name,
    (Profile.Pronouns || ""),
    "hmbala01@louisville.edu",
    Site.BaseUrl,
  ];
  return lines.filter((line) => line !== undefined).join("\n").replace(/\n{3,}/g, "\n\n");
}

// Build a BibTeX file for only the starred publications (the titles come
// from the star buttons on the Publications page). Returns an empty
// string when nothing matches.
export function BuildStarredBibTeX(starredTitles) {
  const wanted = new Set(starredTitles || []);
  const groups = [
    { Entries: Papers, Label: "Journal Article" },
    { Entries: ConferencePapers, Label: "Conference Paper" },
    { Entries: BookChapters, Label: "Book Chapter" },
  ];
  const parts = [];
  for (const group of groups) {
    for (const entry of group.Entries) {
      if (wanted.has(entry.Title)) {
        parts.push(BuildBibTeXEntry(entry, group.Label));
      }
    }
  }
  return parts.join("\n\n");
}

// Build the analytics CSV: the per-year output and effort counts plus the
// static citation metrics — a spreadsheet-ready snapshot of the charts.
export function BuildAnalyticsCSV() {
  const years = {};
  for (const entry of [...Papers, ...ConferencePapers, ...BookChapters]) {
    const year = YearOf(entry);
    if (year) {
      years[year] = years[year] || { BookChapters: 0, Conference: 0, Journal: 0 };
      if (Papers.includes(entry)) {
        years[year].Journal += 1;
      } else if (ConferencePapers.includes(entry)) {
        years[year].Conference += 1;
      } else {
        years[year].BookChapters += 1;
      }
    }
  }
  const rows = [["Year", "Journal articles", "Conference papers", "Book chapters", "Total outputs"]];
  for (const year of Object.keys(years).sort()) {
    const row = years[year];
    rows.push([year, row.Journal, row.Conference, row.BookChapters, row.Journal + row.Conference + row.BookChapters]);
  }
  return rows.map((row) => row.join(",")).join("\n");
}

// Build a vCard (.vcf) contact file from the profile data.
export function BuildVCard() {
  const emails = (Profile.Contact || [])
    .filter((item) => (item.Url || "").startsWith("mailto:"))
    .map((item) => item.Url.replace("mailto:", ""));
  const phone = (Profile.Contact || []).find((item) => (item.Url || "").startsWith("tel:"));
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Balaha;Hossam;Magdy;;",
    "FN:" + Profile.Name,
    "TITLE:" + Profile.Headline,
    "ORG:University of Louisville;Department of Bioengineering",
    ...emails.map((email, index) => "EMAIL;TYPE=" + (index === 0 ? "INTERNET,PREF" : "INTERNET") + ":" + email),
  ];
  if (phone) {
    lines.push("TEL;TYPE=CELL:" + phone.Url.replace("tel:", ""));
  }
  lines.push(
    "URL:" + Site.BaseUrl,
    "ADR;TYPE=WORK:;;Louisville;KY;;USA",
    "NOTE:AI researcher in medical imaging and explainable AI. " + ScholarStats.HeaderLine + ".",
    "END:VCARD",
  );
  return lines.join("\r\n");
}

// Build a complete Markdown CV from the profile data.
export function BuildMarkdownCV() {
  const out = [];
  out.push("# " + Profile.Name);
  out.push("");
  out.push("**" + Profile.Headline + "**");
  out.push("");
  out.push("_" + Profile.SecondaryHeadline + "_");
  out.push("");
  out.push("## Profile");
  out.push(Profile.Summary);
  out.push("");
  out.push("## Education");
  for (const degree of Profile.Education || []) {
    out.push("- **" + degree.Title + "** — " + degree.Org + " (" + degree.Time + ")");
  }
  out.push("");
  out.push("## Experience");
  for (const role of Profile.Experience || []) {
    out.push("- **" + role.Title + "** — " + role.Org + " (" + role.Time + ")");
    for (const bullet of (role.Bullets || []).filter(Boolean)) {
      out.push("  - " + bullet);
    }
  }
  out.push("");
  out.push("## Publications (" + Papers.length + " journal articles, " + ConferencePapers.length + " conference papers, " + BookChapters.length + " book chapters)");
  out.push("");
  for (const entry of CollectPublications()) {
    const year = YearOf(entry);
    const doi = FindDoi(entry);
    out.push("- " + entry.Title + ". *" + entry.Venue + "* (" + (year || "n.d.") + ")." + (doi ? " " + doi + "." : ""));
  }
  out.push("");
  out.push("## Projects, Codes & Datasets");
  for (const project of Projects) {
    const links = (project.Links || []).map((link) => "[" + link.Label + "](" + link.Url + ")").join(" · ");
    out.push("- **" + project.Title + "**" + (project.Badge && project.Badge.Text ? " — " + project.Badge.Text : "") + (links ? " — " + links : ""));
  }
  out.push("");
  out.push("## Skills & Tools");
  for (const category of Skills) {
    out.push("- **" + category.Category + "**: " + category.Items.join(", "));
  }
  out.push("");
  out.push("## Contact");
  const email = emails0();
  out.push("- Email: " + (email || "hmbala01@louisville.edu"));
  out.push("- Live CV: " + Site.BaseUrl);
  out.push("- Google Scholar: https://scholar.google.com/citations?user=S_EDE0QAAAAJ&hl=en");
  out.push("");
  out.push("_Generated " + new Date().toISOString().slice(0, 10) + " from " + Site.BaseUrl + "_");
  return out.join("\n") + "\n";

  // The first email from the profile contact list.
  function emails0() {
    const item = (Profile.Contact || []).find((contact) => (contact.Url || "").startsWith("mailto:"));
    return item ? item.Url.replace("mailto:", "") : "";
  }
}

// Format one publication as a citation in the given style.
export function BuildCitation(Entry, Style) {
  const year = YearOf(Entry);
  const doi = FindDoi(Entry);
  const doiText = doi ? " https://doi.org/" + doi + "." : "";
  if (Style === "ieee") {
    return "H. M. Balaha et al., \"" + Entry.Title + ",\" " + Entry.Venue + ", " + (year || "n.d.") + "." + doiText;
  }
  if (Style === "vancouver") {
    return "Balaha HM, et al. " + Entry.Title + ". " + Entry.Venue + ". " + (year || "n.d.") + "." + doiText;
  }
  // APA by default.
  return "Balaha, H. M. (et al.). (" + (year || "n.d.") + "). " + Entry.Title + ". " + Entry.Venue + "." + doiText;
}

// Build the one-line citation metrics snippet for quick sharing.
export function BuildMetricsLine() {
  return Profile.Name + " — " + ScholarStats.Citations + " citations, h-index " +
    ScholarStats.HIndex + ", i10-index " + ScholarStats.I10Index +
    " (Google Scholar, " + ScholarStats.Updated + "). " + Site.BaseUrl;
}

// Build a copyable HTML snippet with live citation-stat badges.
export function BuildEmbedBadge() {
  const badge = "https://img.shields.io/badge/citations-" + encodeURIComponent(ScholarStats.Citations.replace("+", "%2B")) + "-0f766e";
  return '<a href="' + Site.BaseUrl + '"><img alt="' + Profile.Name + ' — citations" src="' + badge + '"></a>' +
    ' <a href="' + Site.BaseUrl + '"><img alt="' + Profile.Name + ' — h-index" src="https://img.shields.io/badge/h--index-' +
    ScholarStats.HIndex + '-3d5afe"></a>';
}

// Pick a random publication (the random-paper explorer tool).
export function PickRandomPublication() {
  const all = CollectPublications();
  return all[Math.floor(Math.random() * all.length)] || null;
}
