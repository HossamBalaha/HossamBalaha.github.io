// Route registry and profile-derived indexes for search and navigation.
//
// The page registry is the single source of truth for every route in the
// app: the sidebar navigation, the page titles, and the unified search
// corpus all derive from it, so a new page only needs one entry here plus
// one <Route> in App.jsx.

import { Profile, Skills } from "@/Data/DataIndex";

// Every page in the app with its sidebar group, mobile short label, and a
// subtitle used by the command palette and the search page.
export const Pages = [
  { To: "/", Label: "Overview", Short: "Home", Group: "Main", Subtitle: "Profile, key statistics, and highlights" },
  { To: "/biography", Label: "Biography", Short: "Bio", Group: "Main", Subtitle: "Research biography and teaching philosophy" },
  { To: "/skills", Label: "Skills & Tools", Short: "Skills", Group: "Main", Subtitle: "Programming, AI/ML, medical imaging, and engineering toolbox" },
  { To: "/publications", Label: "Publications", Short: "Papers", Group: "Research", Subtitle: "Journal articles, conference papers, and book chapters" },
  { To: "/talks", Label: "Talks & Conferences", Short: "Talks", Group: "Research", Subtitle: "Invited talks and conference participation" },
  { To: "/books", Label: "Books", Short: "Books", Group: "Research", Subtitle: "Authored technical books" },
  { To: "/projects", Label: "Projects", Short: "Projects", Group: "Research", Subtitle: "Open-source projects, datasets, and packages" },
  { To: "/rankings", Label: "Scholar Rankings", Short: "Rankings", Group: "Research", Subtitle: "Citation metrics, rankings, and research analytics" },
  { To: "/editorial", Label: "Editorial & Review", Short: "Editorial", Group: "Research", Subtitle: "Editorial appointments, peer-review service, and training certificates" },
  { To: "/analytics", Label: "Research Analytics", Short: "Analytics", Group: "Research", Subtitle: "The full charts dashboard and the citation forecast" },
  { To: "/certifications", Label: "Certifications", Short: "Certs", Group: "Credentials", Subtitle: "Professional certifications and career exams" },
  { To: "/awards", Label: "Awards", Short: "Awards", Group: "Credentials", Subtitle: "Honors and recognition" },
  { To: "/experience", Label: "Experience & Education", Short: "Experience", Group: "Credentials", Subtitle: "Academic appointments, industry roles, and degrees" },
  { To: "/contact", Label: "Contact", Short: "Contact", Group: "Credentials", Subtitle: "Email, phone, and professional profiles" },
  { To: "/export", Label: "Export Center", Short: "Export", Group: "Export & Search", Subtitle: "Download the CV as Word, BibTeX, RIS, CSV, or JSON Resume" },
  { To: "/search", Label: "Search", Short: "Search", Group: "Export & Search", Subtitle: "Search the whole CV with fuzzy matching" },
  { To: "/accessibility", Label: "Accessibility Audit", Short: "A11y", Group: "Export & Search", Subtitle: "The live WCAG self-audit of the app" },
];

// Flatten the registry into the page entries of the search corpus.
export const NavItems = Pages.map((page) => ({
  Label: page.Label,
  Route: page.To,
  Subtitle: page.Subtitle,
  Type: "Page",
}));

// Profile-derived indexes reused by the search corpus.
export const AwardsIndex = Profile.Awards || [];
export const ExperienceIndex = Profile.Experience || [];
export const EducationIndex = Profile.Education || [];
export { Skills };
