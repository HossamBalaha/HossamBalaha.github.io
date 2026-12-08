// Navigation configuration shared by the sidebar, top bar, and bottom tabs.
//
// The route registry lives in Data/NavIndex.js (the single source of
// truth); this module attaches icons and dataset counts and groups the
// routes into sidebar sections. The icons come from react-icons
// (FontAwesome 5), matching the classic view's icon language.
import { FaAddressCard, FaAward, FaBook, FaBookOpen, FaBriefcase, FaCertificate, FaChartArea, FaChartLine, FaCodeBranch, FaDownload, FaFileAlt, FaHome, FaMicrophone, FaPenNib, FaSearch, FaTools, FaUniversalAccess } from "react-icons/fa";

import {
  BookChapters,
  Books,
  CareerCertifications,
  Certifications,
  ConferencePapers,
  ConferenceTalks,
  Papers,
  Profile,
  Projects,
} from "@/Data/DataIndex";

// The entry count shown next to each route (when the dataset provides one).
const Counts = {
  "/publications": Papers.length + ConferencePapers.length + BookChapters.length,
  "/talks": ConferenceTalks.length,
  "/books": Books.length,
  "/projects": Projects.length,
  "/certifications": Certifications.length + CareerCertifications.length,
  "/awards": Profile.Awards.length,
};

// Build one navigation item with its icon and live count.
function buildNavItem(To, Label, Icon) {
  return { Count: Counts[To] || 0, Icon, Label, To };
}

// The sidebar navigation grouped by the registry's section labels.
// Kept as literal arrays (not computed with .map) so the fast-refresh
// rule stays satisfied with this file's constant exports.
export const NavSections = [
  {
    Label: "Main",
    Items: [
      buildNavItem("/", "Overview", FaHome),
      buildNavItem("/biography", "Biography", FaBookOpen),
      buildNavItem("/skills", "Skills & Tools", FaTools),
    ],
  },
  {
    Label: "Research",
    Items: [
      buildNavItem("/publications", "Publications", FaFileAlt),
      buildNavItem("/talks", "Talks & Conferences", FaMicrophone),
      buildNavItem("/books", "Books", FaBook),
      buildNavItem("/projects", "Projects", FaCodeBranch),
      buildNavItem("/rankings", "Scholar Rankings", FaChartLine),
      buildNavItem("/editorial", "Editorial & Review", FaPenNib),
      buildNavItem("/analytics", "Research Analytics", FaChartArea),
    ],
  },
  {
    Label: "Credentials",
    Items: [
      buildNavItem("/certifications", "Certifications", FaCertificate),
      buildNavItem("/awards", "Awards", FaAward),
      buildNavItem("/experience", "Experience & Education", FaBriefcase),
      buildNavItem("/contact", "Contact", FaAddressCard),
    ],
  },
  {
    Label: "Export & Search",
    Items: [
      buildNavItem("/export", "Export Center", FaDownload),
      buildNavItem("/search", "Search", FaSearch),
      buildNavItem("/accessibility", "Accessibility", FaUniversalAccess),
    ],
  },
];

// The primary tabs pinned to the mobile bottom bar.
export const PrimaryTabs = [
  { To: "/", Label: "Overview", Icon: FaHome },
  { To: "/publications", Label: "Papers", Icon: FaFileAlt },
  { To: "/projects", Label: "Projects", Icon: FaCodeBranch },
  { To: "/certifications", Label: "Certs", Icon: FaCertificate },
];
