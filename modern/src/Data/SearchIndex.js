// Unified search corpus for the modern CV app.
//
// Everything a visitor can look for — pages, publications, projects,
// certifications, awards, experience, and skill items — is flattened into
// one list with type labels, routes, and per-item anchor ids. The command
// palette and the search page share this corpus through a fuzzy
// (typo-tolerant) Fuse index; picking a result navigates to the item's own
// card, which centers and flashes — the same browse-and-focus treatment as
// the random paper picker.

import Fuse from "fuse.js";

import {
  BookChapters,
  Books,
  CareerCertifications,
  Certifications,
  ConferencePapers,
  ConferenceTalks,
  Papers,
  Projects,
} from "@/Data/DataIndex";
import {
  AwardsIndex,
  EducationIndex,
  ExperienceIndex,
  NavItems,
  Skills,
} from "@/Data/NavIndex";
import { PublicationSlug } from "@/Utils/Exports";

// Build the stable anchor id for one entry: the prefix its destination page
// scans for plus the shared slug of its title.
function AnchorId(prefix, title) {
  return prefix + "-" + PublicationSlug(title);
}

// Flatten the skills categories into one entry per item. Each skill anchors
// to its category card on the Skills page (the category owns the card).
const SkillEntries = Skills.flatMap((category) =>
  category.Items.map((item) => ({
    Anchor: AnchorId("skills", category.Category),
    Label: item,
    Route: "/skills",
    Subtitle: category.Category,
    Type: "Skill",
  })),
);

// Build the publication entries (journal, conference, chapters, books).
const PublicationEntries = [
  ...Papers.map((paper) => ({ Entry: paper, Prefix: "pub", Route: "/publications", Type: "Journal Article" })),
  ...ConferencePapers.map((paper) => ({ Entry: paper, Prefix: "pub", Route: "/publications", Type: "Conference Paper" })),
  ...BookChapters.map((chapter) => ({ Entry: chapter, Prefix: "pub", Route: "/publications", Type: "Book Chapter" })),
  ...Books.map((book) => ({ Entry: book, Prefix: "book-card", Route: "/books", Type: "Book" })),
].map(({ Entry, Prefix, Route, Type }) => ({
  Anchor: AnchorId(Prefix, Entry.Title),
  Label: Entry.Title,
  Route,
  Subtitle: Entry.Venue,
  Type,
}));

// Build the remaining dataset entries with their target routes and anchors.
const ProjectEntries = Projects.map((project) => ({
  Anchor: AnchorId("proj", project.Title),
  Label: project.Title,
  Route: "/projects",
  Subtitle: project.Badge ? project.Badge.Text : "",
  Type: "Project",
}));
const TalkEntries = ConferenceTalks.map((talk) => ({
  Anchor: AnchorId("talk", talk.Title),
  Label: talk.Title,
  Route: "/talks",
  Subtitle: talk.Venue,
  Type: "Talk & Conference",
}));
const CertificationEntries = [
  ...Certifications.map((cert) => ({ Entry: cert, Type: "Certification" })),
  ...CareerCertifications.map((cert) => ({ Entry: cert, Type: "Career Exam" })),
].map(({ Entry, Type }) => ({
  Anchor: AnchorId("cert", Entry.Title),
  Label: Entry.Title,
  Route: "/certifications",
  Subtitle: Entry.Issuer,
  Type,
}));
const AwardEntries = AwardsIndex.map((award) => ({
  Anchor: AnchorId("award", award.Title),
  Label: award.Title,
  Route: "/awards",
  Subtitle: award.Org,
  Type: "Award",
}));
const ExperienceEntries = ExperienceIndex.map((role) => ({
  Anchor: AnchorId("exp", role.Title),
  Label: role.Title + " — " + role.Org,
  Route: "/experience",
  Subtitle: role.Time,
  Type: "Experience",
}));
const EducationEntries = EducationIndex.map((degree) => ({
  Anchor: AnchorId("edu", degree.Title),
  Label: degree.Title,
  Route: "/experience",
  Subtitle: degree.Org,
  Type: "Education",
}));

// The full corpus searched by the palette and the search page.
export const SearchCorpus = [
  ...NavItems,
  ...PublicationEntries,
  ...ProjectEntries,
  ...TalkEntries,
  ...CertificationEntries,
  ...AwardEntries,
  ...ExperienceEntries,
  ...EducationEntries,
  ...SkillEntries,
];

// The fuzzy-searchable index shared across components.
export const SearchFuse = new Fuse(SearchCorpus, {
  // Search the label first, then the venue and the type.
  keys: [
    { name: "Label", weight: 0.6 },
    { name: "Subtitle", weight: 0.25 },
    { name: "Type", weight: 0.15 },
  ],
  // Score small label matches ahead of long subtitle matches.
  ignoreLocation: true,
  includeScore: true,
  minMatchCharLength: 2,
  threshold: 0.4,
});
