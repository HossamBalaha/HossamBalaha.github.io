// Data index for the modern CV app.
//
// Every list-based CV section is imported straight from the shared
// ../data JSON files (the single source of truth also used by the classic
// build), then enriched with small derived helpers used across the pages.

import Academies from "@data/Academies.json";
import Applications from "@data/Applications.json";
import BookChapters from "@data/BookChapters.json";
import Books from "@data/Books.json";
import CareerCertifications from "@data/CareerCertifications.json";
import Certifications from "@data/Certifications.json";
import Communities from "@data/Communities.json";
import Competitions from "@data/Competitions.json";
import ConferencePapers from "@data/ConferencePapers.json";
import ConferenceTalks from "@data/ConferenceTalks.json";
import EducationalContent from "@data/EducationalContent.json";
import Freelance from "@data/Freelance.json";
import Galleries from "@data/Galleries.json";
import Judgments from "@data/Judgments.json";
import Languages from "@data/Languages.json";
import Mentorships from "@data/Mentorships.json";
import Papers from "@data/Papers.json";
import Patents from "@data/Patents.json";
import ProfileRaw from "@data/Profile.json";
import Projects from "@data/Projects.json";
import ScholarRankings from "@data/ScholarRankings.json";
// The {{Scholar:...}} token resolver: the shared data files embed these
// tokens exactly like the classic template does; Build.py resolves them
// for the classic view at build time, and this resolves them for the
// modern app once at module load (a literal "{{Scholar:HeaderLine}}" must
// never reach the screen).
const ScholarTokens = {
  "Scholar:HeaderLine": ScholarStats.HeaderLine,
  "Scholar:Citations": ScholarStats.Citations,
  "Scholar:HIndex": ScholarStats.HIndex,
  "Scholar:I10Index": ScholarStats.I10Index,
  "Scholar:Updated": ScholarStats.Updated,
};

function ResolveScholarTokens(text) {
  // Null-safe: an absent field must stay absent — String(undefined) would
  // leak the literal text "undefined" into the page and every export.
  if (text == null) {
    return text;
  }
  return String(text).replace(/\{\{(Scholar:[A-Za-z0-9]+)\}\}/g, (whole, key) => (
    Object.prototype.hasOwnProperty.call(ScholarTokens, key) ? ScholarTokens[key] : whole
  ));
}

// Join a value that may be a paragraph array into one text block with
// real paragraph breaks (JSON exports store multi-paragraph text as a
// list; a raw array would render comma-joined in React and in exports).
function JoinParagraphs(value) {
  if (Array.isArray(value)) {
    return value.map((part) => String(part || "").trim()).filter(Boolean).join("\n\n");
  }
  return value;
}

const ProfileResolved = {
  ...ProfileRaw,
  // Text blocks that may arrive as paragraph arrays join with real
  // paragraph breaks (React would comma-join a raw array child).
  Biography: ResolveScholarTokens(JoinParagraphs(ProfileRaw.Biography)),
  LongBiography: ResolveScholarTokens(JoinParagraphs(ProfileRaw.LongBiography)),
  Summary: ResolveScholarTokens(JoinParagraphs(ProfileRaw.Summary)),
  Headline: ResolveScholarTokens(JoinParagraphs(ProfileRaw.Headline)),
  SecondaryHeadline: ResolveScholarTokens(JoinParagraphs(ProfileRaw.SecondaryHeadline)),
  Contact: (ProfileRaw.Contact || []).map((item) => ({ ...item, Text: ResolveScholarTokens(item.Text) })),
  Awards: (ProfileRaw.Awards || []).map((award) => ({
    ...award,
    Title: ResolveScholarTokens(award.Title),
    Org: ResolveScholarTokens(JoinParagraphs(award.Org)),
    Time: ResolveScholarTokens(JoinParagraphs(award.Time)),
  })),
  Experience: (ProfileRaw.Experience || []).map((role) => ({ ...role, Org: ResolveScholarTokens(JoinParagraphs(role.Org)) })),
  Education: (ProfileRaw.Education || []).map((degree) => ({
    ...degree,
    Title: ResolveScholarTokens(JoinParagraphs(degree.Title)),
    Org: ResolveScholarTokens(JoinParagraphs(degree.Org)),
    Description: ResolveScholarTokens(JoinParagraphs(degree.Description)),
  })),
};
import ScholarService from "@data/ScholarlyService.json";
import ScholarStats from "@data/ScholarStats.json";
import SciInterests from "@data/SciInterests.json";
import Site from "@data/Site.json";
import Skills from "@data/Skills.json";
import Teaching from "@data/Teaching.json";
import InstructorRoles from "@data/InstructorRoles.json";
import Volunteering from "@data/Volunteering.json";

// Extract a four-digit year from a free-form date string.
export function ExtractYear(timeText) {
  // Match the first 19xx/20xx occurrence in the text.
  const match = String(timeText || "").match(/(19|20)\d{2}/);
  return match ? match[0] : "";
}

// Build the sorted, unique list of years present in a dataset.
export function CollectYears(entries) {
  // Reduce the entries into a unique set of years, newest first.
  const years = new Set();
  for (const entry of entries) {
    const year = ExtractYear(entry.Time || entry.Date || "");
    if (year) {
      years.add(year);
    }
  }
  return Array.from(years).sort((a, b) => Number(b) - Number(a));
}

// Filter entries by a free-text query across their textual fields.
export function FilterByQuery(entries, query) {
  // An empty query keeps every entry.
  const needle = String(query || "").trim().toLowerCase();
  if (!needle) {
    return entries;
  }
  return entries.filter((entry) => {
    // Search the title, venue, and any link fields.
    const haystack = [
      entry.Title,
      entry.Venue,
      entry.Org,
      entry.Issuer,
      entry.Description,
      Array.isArray(entry.Links) ? entry.Links.map((link) => link.Label + " " + link.Url).join(" ") : "",
      Array.isArray(entry.Descriptions) ? entry.Descriptions.join(" ") : "",
    ].join(" ").toLowerCase();
    return haystack.includes(needle);
  });
}

// The publication groups shown on the Publications page.
export const PublicationGroups = [
  { Key: "journal", Label: "Journal Articles", Entries: Papers },
  { Key: "conference", Label: "Conference Papers", Entries: ConferencePapers },
  { Key: "chapters", Label: "Book Chapters", Entries: BookChapters },
];

// The certification groups shown on the Certifications page.
export const CertificationGroups = [
  { Key: "recent", Label: "Recent Certifications", Entries: Certifications },
  { Key: "career", Label: "Career Exams", Entries: CareerCertifications },
];

// Featured projects promoted on the Overview page (by exact repository name).
export const FeaturedProjectTitles = [
  "Praxam",
  "AnatoLab",
  "Advanced Vision Architecture Classification and Analysis Pipeline",
];

// Export everything the pages need as one namespaced bundle.
export {
  Academies,
  Applications,
  BookChapters,
  Books,
  CareerCertifications,
  Certifications,
  Communities,
  Competitions,
  ConferencePapers,
  ConferenceTalks,
  EducationalContent,
  Freelance,
  Galleries,
  InstructorRoles,
  Judgments,
  Languages,
  Mentorships,
  Papers,
  Patents,
  ProfileResolved as Profile,
  Projects,
  ScholarRankings,
  ScholarService,
  ScholarStats,
  SciInterests,
  Site,
  Skills,
  Teaching,
  Volunteering,
};
