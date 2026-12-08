// Word export engine for the modern CV app — a faithful port of the
// classic view's pipeline. Builds one complete HTML document from the
// shared data files (honoring the full classic option set: typeface,
// size, accent color, paper, margins, heading scale, paragraph spacing,
// DOI display, date format, bullet style, publication range, watermark,
// contact layout, document language, the 60 processing flags, and the
// classic's complete 32-section catalog), then converts it to a native
// .docx with html-docx-js — the exact library the classic view uses.
// The same HTML feeds the export modal's live preview, so the preview is
// the document. All 32 classic sections render from the shared data —
// the exported document matches the classic view's default content.
import {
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
  InstructorRoles,
  Judgments,
  Languages,
  Mentorships,
  Papers,
  Patents,
  Profile,
  Projects,
  ScholarRankings,
  ScholarService,
  ScholarStats,
  SciInterests,
  Skills,
  Teaching,
  Volunteering,
} from "@/Data/DataIndex";

// ---------------------------------------------------------------------------
// The classic option lists (ported verbatim from the classic view's export
// modal so both views offer the identical customization surface).
// ---------------------------------------------------------------------------

// The typefaces offered for the document body.
export const WordFontOptions = [
  { Value: "Calibri, Arial, sans-serif", Label: "Calibri (ATS Standard)", IsDefault: true },
  { Value: "Aptos, Calibri, Arial, sans-serif", Label: "Aptos (Modern Office)", IsDefault: false },
  { Value: "\"Segoe UI\", SegoeUI, sans-serif", Label: "Segoe UI", IsDefault: false },
  { Value: "Arial, Helvetica, sans-serif", Label: "Arial", IsDefault: false },
  { Value: "Helvetica, Arial, sans-serif", Label: "Helvetica", IsDefault: false },
  { Value: "Verdana, Geneva, sans-serif", Label: "Verdana", IsDefault: false },
  { Value: "Tahoma, Geneva, sans-serif", Label: "Tahoma", IsDefault: false },
  { Value: "\"Trebuchet MS\", Helvetica, sans-serif", Label: "Trebuchet MS", IsDefault: false },
  { Value: "\"Times New Roman\", Times, serif", Label: "Times New Roman", IsDefault: false },
  { Value: "Cambria, Georgia, serif", Label: "Cambria", IsDefault: false },
  { Value: "Georgia, serif", Label: "Georgia", IsDefault: false },
  { Value: "Garamond, serif", Label: "Garamond", IsDefault: false },
  { Value: "\"Palatino Linotype\", Palatino, serif", Label: "Palatino Linotype", IsDefault: false },
  { Value: "\"Book Antiqua\", Palatino, serif", Label: "Book Antiqua", IsDefault: false },
  { Value: "\"Century Gothic\", CenturyGothic, sans-serif", Label: "Century Gothic", IsDefault: false },
  { Value: "\"Franklin Gothic Medium\", Arial, sans-serif", Label: "Franklin Gothic Medium", IsDefault: false },
  { Value: "Lato, sans-serif", Label: "Lato (Modern)", IsDefault: false },
  { Value: "\"Open Sans\", sans-serif", Label: "Open Sans", IsDefault: false },
  { Value: "Roboto, sans-serif", Label: "Roboto", IsDefault: false },
  { Value: "Inter, sans-serif", Label: "Inter", IsDefault: false },
  { Value: "Montserrat, sans-serif", Label: "Montserrat", IsDefault: false },
  { Value: "Raleway, sans-serif", Label: "Raleway", IsDefault: false },
  { Value: "\"Source Sans Pro\", sans-serif", Label: "Source Sans Pro", IsDefault: false },
  { Value: "\"Source Serif Pro\", serif", Label: "Source Serif Pro", IsDefault: false },
  { Value: "Merriweather, serif", Label: "Merriweather", IsDefault: false },
  { Value: "\"Playfair Display\", serif", Label: "Playfair Display", IsDefault: false },
  { Value: "\"Noto Sans\", sans-serif", Label: "Noto Sans", IsDefault: false },
];

// The base body text sizes.
export const WordSizeOptions = [
  { Value: "9pt", Label: "9pt (Ultra Compact)", IsDefault: false },
  { Value: "10pt", Label: "10pt (Compact)", IsDefault: false },
  { Value: "10.5pt", Label: "10.5pt (US Standard)", IsDefault: false },
  { Value: "11pt", Label: "11pt (Standard)", IsDefault: true },
  { Value: "11.5pt", Label: "11.5pt (Executive)", IsDefault: false },
  { Value: "12pt", Label: "12pt (Large)", IsDefault: false },
  { Value: "13pt", Label: "13pt (Accessibility)", IsDefault: false },
];

// The accent colors for headings and links.
export const WordColorOptions = [
  { Value: "#000000", Label: "Black (ATS Safest)", IsDefault: true },
  { Value: "#111827", Label: "Gray 900", IsDefault: false },
  { Value: "#1F2937", Label: "Charcoal", IsDefault: false },
  { Value: "#334155", Label: "Slate Gray", IsDefault: false },
  { Value: "#475569", Label: "Steel Gray", IsDefault: false },
  { Value: "#1A365D", Label: "Navy Blue", IsDefault: false },
  { Value: "#1E3A8A", Label: "Royal Blue", IsDefault: false },
  { Value: "#1D4ED8", Label: "Strong Blue", IsDefault: false },
  { Value: "#2563EB", Label: "Bright Blue", IsDefault: false },
  { Value: "#3B82F6", Label: "Sky Blue", IsDefault: false },
  { Value: "#0EA5E9", Label: "Cyan Blue", IsDefault: false },
  { Value: "#0F766E", Label: "Brand Teal", IsDefault: false },
  { Value: "#0D9488", Label: "Teal 600", IsDefault: false },
  { Value: "#059669", Label: "Emerald", IsDefault: false },
  { Value: "#047857", Label: "Green 700", IsDefault: false },
  { Value: "#14532D", Label: "Forest Green", IsDefault: false },
  { Value: "#166534", Label: "Deep Green", IsDefault: false },
  { Value: "#4D7C0F", Label: "Olive", IsDefault: false },
  { Value: "#7F1D1D", Label: "Maroon 900", IsDefault: false },
  { Value: "#991B1B", Label: "Dark Red", IsDefault: false },
  { Value: "#B91C1C", Label: "Red 700", IsDefault: false },
  { Value: "#800020", Label: "Burgundy", IsDefault: false },
  { Value: "#881337", Label: "Rose 900", IsDefault: false },
  { Value: "#4C1D95", Label: "Violet 900", IsDefault: false },
  { Value: "#6D28D9", Label: "Violet 700", IsDefault: false },
  { Value: "#7C3AED", Label: "Purple 600", IsDefault: false },
  { Value: "#1E1B4B", Label: "Indigo 950", IsDefault: false },
  { Value: "#C2410C", Label: "Orange 700", IsDefault: false },
  { Value: "#9A3412", Label: "Burnt Orange", IsDefault: false },
  { Value: "#B45309", Label: "Amber 700", IsDefault: false },
  { Value: "#A16207", Label: "Bronze", IsDefault: false },
  { Value: "#78350F", Label: "Coffee", IsDefault: false },
];

// The physical paper sizes.
export const WordPaperOptions = [
  { Value: "8.5in 11.0in", Label: "US Letter (8.5 x 11)", IsDefault: true },
  { Value: "210mm 297mm", Label: "A4 (210 x 297 mm)", IsDefault: false },
  { Value: "8.5in 14.0in", Label: "US Legal (8.5 x 14)", IsDefault: false },
  { Value: "297mm 420mm", Label: "A3 (297 x 420 mm)", IsDefault: false },
  { Value: "148mm 210mm", Label: "A5 (148 x 210 mm)", IsDefault: false },
  { Value: "7.25in 10.5in", Label: "Executive (7.25 x 10.5)", IsDefault: false },
  { Value: "176mm 250mm", Label: "B5 (176 x 250 mm)", IsDefault: false },
  { Value: "5.5in 8.5in", Label: "Statement (5.5 x 8.5)", IsDefault: false },
];

// The page margin presets.
export const WordMarginOptions = [
  { Value: "0.25in", Label: "Ultra Narrow (0.25 in)", IsDefault: false },
  { Value: "0.5in", Label: "Narrow (0.5 in)", IsDefault: false },
  { Value: "0.6in", Label: "Moderate (0.6 in)", IsDefault: false },
  { Value: "0.75in", Label: "Normal (0.75 in)", IsDefault: true },
  { Value: "1in", Label: "Wide (1.0 in)", IsDefault: false },
  { Value: "1.25in", Label: "Extra Wide (1.25 in)", IsDefault: false },
];

// The heading-size presets.
export const WordHeadingScaleOptions = [
  { Value: "compact", Label: "Compact Headings", IsDefault: false },
  { Value: "standard", Label: "Standard Headings", IsDefault: true },
  { Value: "executive", Label: "Executive Headings", IsDefault: false },
];

// The paragraph-spacing presets.
export const WordParagraphSpacingOptions = [
  { Value: "compact", Label: "Compact Spacing", IsDefault: false },
  { Value: "standard", Label: "Standard Spacing", IsDefault: true },
  { Value: "comfortable", Label: "Comfortable Spacing", IsDefault: false },
];

// How publication DOIs are presented.
export const WordDoiOptions = [
  { Value: "show", Label: "Show as Links", IsDefault: true },
  { Value: "plain", Label: "Plain Text", IsDefault: false },
  { Value: "hide", Label: "Hide Completely", IsDefault: false },
];

// How dates are formatted.
export const WordDateFormatOptions = [
  { Value: "original", Label: "Original", IsDefault: true },
  { Value: "month-year", Label: "Month YYYY", IsDefault: false },
  { Value: "mm-yyyy", Label: "MM/YYYY", IsDefault: false },
];

// The list bullet style.
export const WordBulletOptions = [
  { Value: "disc", Label: "Standard Disc", IsDefault: true },
  { Value: "dash", Label: "Professional Dash (-)", IsDefault: false },
  { Value: "none", Label: "None (No Bullets)", IsDefault: false },
];

// The publication range filter.
export const WordPubLimitOptions = [
  { Value: "all", Label: "All Publications", IsDefault: true },
  { Value: "3y", Label: "Last 3 Years", IsDefault: false },
  { Value: "5y", Label: "Last 5 Years", IsDefault: false },
  { Value: "10", Label: "Top 10 Most Recent", IsDefault: false },
];

// The diagonal watermark text.
export const WordWatermarkOptions = [
  { Value: "none", Label: "None", IsDefault: true },
  { Value: "draft", Label: "DRAFT", IsDefault: false },
  { Value: "confidential", Label: "CONFIDENTIAL", IsDefault: false },
];

// The header contact layout.
export const WordContactLayoutOptions = [
  { Value: "inline", Label: "Inline Centered", IsDefault: true },
  { Value: "stacked", Label: "Stacked Left", IsDefault: false },
];

// The document language (html lang + Word language).
export const WordLanguageOptions = [
  { Value: "en-US", Label: "English (US)", IsDefault: true },
  { Value: "en-GB", Label: "English (UK)", IsDefault: false },
  { Value: "ar-EG", Label: "Arabic (Egypt)", IsDefault: false },
];

// The processing flags with their labels, tooltips, defaults, and panes —
// ported one-for-one from the classic view's modal.
export const WordCheckboxOptions = [
  { Key: "IsTight", Label: "Ultra-Tight Layout", Tip: "Reduces line spacing and paragraph margins to fit more content onto fewer pages.", Default: false, Pane: "layout" },
  { Key: "JustifyText", Label: "Justify Text Alignment", Tip: "Aligns text to both left and right margins for a formal look.", Default: true, Pane: "layout" },
  { Key: "HighContrast", Label: "High Contrast Accessibility", Tip: "Forces black text and maximizes readability.", Default: false, Pane: "layout" },
  { Key: "RemoveShadows", Label: "Remove Visual Shadows", Tip: "Strips shadows and visual effects for cleaner print output.", Default: true, Pane: "layout" },
  { Key: "ShowUrls", Label: "Show Hyperlink URLs", Tip: "Appends the raw URL in brackets next to clickable text.", Default: false, Pane: "content" },
  { Key: "SmartUrls", Label: "Smart URL Beautifier", Tip: "Strips https:// and www. from link text for a cleaner appearance.", Default: true, Pane: "content" },
  { Key: "Grayscale", Label: "Grayscale / Ink-Saver Mode", Tip: "Forces black and white output and removes background colors.", Default: false, Pane: "content" },
  { Key: "NoArabic", Label: "Exclude Non-English Text", Tip: "Strips Arabic and other non-Latin characters that may cause parsing issues.", Default: false, Pane: "content" },
  { Key: "Altmetric", Label: "Include Altmetric Badges", Tip: "Embeds Altmetric donut badges next to publications with a DOI. Off by default — many papers have no Altmetric score.", Default: false, Pane: "content" },
  { Key: "CleanWhitespace", Label: "Normalize Whitespace", Tip: "Removes extra spaces and non-breaking spaces for cleaner output.", Default: true, Pane: "content" },
  { Key: "StableTables", Label: "ATS Safe Tables", Tip: "Uses fixed table behavior for more predictable Word rendering.", Default: true, Pane: "content" },
  { Key: "CareerSnapshot", Label: "Dynamic Career Snapshot Table", Tip: "Inserts a summary table with experience, publications, and patents.", Default: false, Pane: "advanced" },
  { Key: "UrlDirectory", Label: "Smart Print-Friendly URL Directory", Tip: "Compiles all hyperlinks into a clean appendix at the end.", Default: true, Pane: "advanced" },
  { Key: "AcronymGlossary", Label: "Automated Acronym Glossary", Tip: "Appends a glossary table for technical acronyms.", Default: false, Pane: "advanced" },
  { Key: "AtsInject", Label: "ATS Keyword Injection (Hidden)", Tip: "Embeds hidden keyword text at the bottom.", Default: false, Pane: "advanced" },
  { Key: "RemoveDois", Label: "Remove Publication DOIs (Save Space)", Tip: "Strips DOI links from publication lists.", Default: false, Pane: "advanced" },
  { Key: "ExcludeExternal", Label: "Exclude External Platform Links", Tip: "Strips GitHub and YouTube URLs from the text body.", Default: false, Pane: "advanced" },
  { Key: "ExcludeFreelance", Label: "Exclude Freelance Stats Section", Tip: "Hides the Freelance statistics section.", Default: false, Pane: "advanced" },
  { Key: "YearsOnly", Label: "Years-Only Dates", Tip: "Shows only years in dates to reduce age bias.", Default: false, Pane: "executive" },
  { Key: "NoUnderlines", Label: "Disable Link Underlines", Tip: "Removes underlines from hyperlinks.", Default: false, Pane: "executive" },
  { Key: "BwLinks", Label: "Black & White Links (Ink Saver)", Tip: "Forces all hyperlinks to print in solid black.", Default: true, Pane: "executive" },
  { Key: "MonoBadges", Label: "Monochrome Badges", Tip: "Forces badges and tags into black and gray outline style.", Default: true, Pane: "executive" },
  { Key: "ConsistentIndent", Label: "Consistent List Indent", Tip: "Applies a uniform indentation level to all lists.", Default: true, Pane: "executive" },
  { Key: "OrphanControl", Label: "Orphan & Widow Protection", Tip: "Prevents single lines from dangling at page boundaries.", Default: true, Pane: "executive" },
  { Key: "UppercaseHeadings", Label: "Uppercase Section Headings", Tip: "Transforms section titles to ALL CAPS.", Default: true, Pane: "content" },
  { Key: "HeadingBorders", Label: "Section Heading Borders", Tip: "Adds a solid underline beneath section headers.", Default: true, Pane: "content" },
  { Key: "Pagebreaks", Label: "Force Page Breaks", Tip: "Ensures every major section starts on a new page.", Default: false, Pane: "content" },
  { Key: "Closing", Label: "Standard Closing & Timestamp", Tip: "Adds references note and generation date.", Default: true, Pane: "content" },
  { Key: "HideStats", Label: "Hide Stats & Metrics Bars", Tip: "Removes visual progress bars and statistical graphics.", Default: true, Pane: "content" },
  { Key: "IncludePhoto", Label: "Include Profile Photo", Tip: "Retains the headshot. Photos are often discouraged in North American ATS submissions.", Default: false, Pane: "content" },
  { Key: "BoldActions", Label: "Bold Action Verbs", Tip: "Bolds the first word of every bullet point.", Default: true, Pane: "advanced" },
  { Key: "HighlightSkills", Label: "Highlight Hard Skills", Tip: "Bolds critical hard skills in the skills section.", Default: true, Pane: "advanced" },
  { Key: "ConfidentialityNotice", Label: "Confidentiality Notice", Tip: "Appends a formal legal confidentiality notice.", Default: false, Pane: "advanced" },
  { Key: "QrCode", Label: "Include Live CV QR Code", Tip: "Generates a scannable QR code in the footer.", Default: false, Pane: "advanced" },
  { Key: "Toc", Label: "Inject Clickable Table of Contents", Tip: "Creates a table of contents with internal links.", Default: false, Pane: "advanced" },
  { Key: "HighlightTopTier", Label: "Highlight Top-Tier Publishers", Tip: "Bolds prestigious publishers such as IEEE and Nature.", Default: true, Pane: "advanced" },
  { Key: "HighlightMetrics", Label: "Academic Impact Metrics Highlight", Tip: "Bolds H-Index and citation counts.", Default: true, Pane: "advanced" },
  { Key: "ExcludeDob", Label: "Exclude Date of Birth (US/CA)", Tip: "Removes date of birth for anti-discrimination compliance.", Default: true, Pane: "advanced" },
  { Key: "ExcludeDemographics", Label: "Exclude Demographics (Bias Prevention)", Tip: "Removes religion, military status, and pronouns.", Default: true, Pane: "advanced" },
  { Key: "FlattenSnapshot", Label: "Flatten Snapshot Table (ATS Safe)", Tip: "Converts the snapshot table into a single line of text.", Default: true, Pane: "advanced" },
  { Key: "HighlightName", Label: "Highlight Candidate Name in Pubs", Tip: "Bolds your name in publication author lists.", Default: true, Pane: "advanced" },
  { Key: "CompactEdu", Label: "Compact Education Details", Tip: "Removes GPA, credit hours, and thesis titles.", Default: false, Pane: "advanced" },
  { Key: "ExcludeCoursework", Label: "Exclude Coursework Lists", Tip: "Removes seminar and coursework lists.", Default: false, Pane: "advanced" },
  { Key: "SectionNumbers", Label: "Roman Numeral Section Numbering", Tip: "Prepends Roman numerals to section headings.", Default: false, Pane: "executive" },
  { Key: "SummaryBullets", Label: "Executive Summary Bullets", Tip: "Converts the Professional Summary into bullet points.", Default: false, Pane: "executive" },
  { Key: "FontKerning", Label: "Premium Font Kerning & Ligatures", Tip: "Enables superior typographic rendering.", Default: true, Pane: "executive" },
  { Key: "HideMorePhotos", Label: "Exclude More Photos Link", Tip: "Removes the More Photos link under the avatar.", Default: true, Pane: "executive" },
  { Key: "FormalRanges", Label: "Formalize Date Ranges", Tip: "Replaces dashes in date ranges with the word to.", Default: true, Pane: "executive" },
  { Key: "CleanEmpty", Label: "Remove Empty List Items & Badges", Tip: "Removes empty list items and broken badges.", Default: true, Pane: "executive" },
  { Key: "RemoveDesigner", Label: "Remove Designer Credit", Tip: "Removes the designer footer credit.", Default: true, Pane: "executive" },
  { Key: "HighlightFirstAuthor", Label: "Highlight First-Author Pubs", Tip: "Highlights publications where you are first author.", Default: true, Pane: "executive" },
  { Key: "RemoveEmpty", Label: "Remove Empty Sections", Tip: "Hides section headers with no remaining content.", Default: true, Pane: "executive" },
  { Key: "FlattenSkills", Label: "Flatten Skills Grid", Tip: "Converts the skills grid into a comma-separated paragraph.", Default: true, Pane: "executive" },
  { Key: "ExcludeSocials", Label: "Exclude Social Media Links", Tip: "Removes social links from the header.", Default: false, Pane: "executive" },
  { Key: "ExcludeTimeNotes", Label: "Exclude Time Notes", Tip: "Removes parenthetical notes from dates.", Default: true, Pane: "executive" },
  { Key: "ItemDividers", Label: "Executive Item Dividers", Tip: "Adds subtle divider lines between major items.", Default: false, Pane: "executive" },
  { Key: "NameFooter", Label: "Include Name in Footer", Tip: "Adds the candidate name to the footer.", Default: false, Pane: "executive" },
  { Key: "DocumentControl", Label: "Document Control Footer", Tip: "Adds generation metadata to the footer.", Default: false, Pane: "executive" },
  { Key: "ReplacePresent", Label: "Replace Present with Current Date", Tip: "Replaces Present with the current month and year.", Default: false, Pane: "executive" },
  { Key: "StripRedundant", Label: "Strip Redundant Link Texts", Tip: "Removes generic link texts such as Click to Open.", Default: true, Pane: "executive" },
];

// The classic 32-section catalog — the exact order and labels of the
// classic view's SectionMapping, so both exports offer (and default to)
// the identical section set. Every section renders from the shared data
// files, matching the classic view's default exported content. The
// ExportName is the heading the classic document actually prints (the
// classic's export step renames Experience-style headings to
// "WORK EXPERIENCE" and Sci. Interests to "SKILLS & EXPERTISE").
export const WordSectionCatalog = [
  { Key: "ProfessionalSummary", Name: "Professional Summary", ExportName: "Professional Summary" },
  { Key: "Biography", Name: "Biography", ExportName: "Biography" },
  { Key: "LongBiography", Name: "Long Biography", ExportName: "Long Biography" },
  { Key: "Experience", Name: "Experience", ExportName: "WORK EXPERIENCE" },
  { Key: "ScientificInterests", Name: "Scientific Interests", ExportName: "SKILLS & EXPERTISE" },
  { Key: "Education", Name: "Education", ExportName: "Education" },
  { Key: "Languages", Name: "Languages", ExportName: "Languages" },
  { Key: "Patents", Name: "Patents", ExportName: "Patents" },
  { Key: "AuthoredBooks", Name: "Authored Books", ExportName: "Authored Books" },
  { Key: "GraduateMentorship", Name: "Graduate Mentorship", ExportName: "Graduate Mentorship & Co-Supervision" },
  { Key: "Communities", Name: "Communities", ExportName: "Communities" },
  { Key: "OfficialScientificAwards", Name: "Official Scientific Awards", ExportName: "Official Scientific Awards" },
  { Key: "ScholarRankings", Name: "Top-1000 Scholar Rankings (October 2026 Edition)", ExportName: "Top-1000 Scholar Rankings (October 2026 Edition)" },
  { Key: "ScientificAcademiesWorkshops", Name: "Scientific Academies & Workshops", ExportName: "Scientific Academies and Workshops" },
  { Key: "ConferencesTalks", Name: "Conferences & Talks", ExportName: "Conferences and Talks" },
  { Key: "TeachingExperience", Name: "Teaching Experience", ExportName: "WORK EXPERIENCE" },
  { Key: "CodesDatasets", Name: "Codes & Datasets", ExportName: "Codes & Datasets" },
  { Key: "FeaturedPublications", Name: "Featured Publications", ExportName: "Featured Publications" },
  { Key: "PublishedPapers", Name: "Published Journal Articles", ExportName: "Published Journal Articles" },
  { Key: "PublishedConferences", Name: "Published Conference Papers", ExportName: "Published Conference Papers" },
  { Key: "SkillsTools", Name: "Skills & Tools", ExportName: "Skills & Tools" },
  { Key: "PublishedBookChapters", Name: "Published Book Chapters", ExportName: "Published Book Chapters" },
  { Key: "ActivitiesVolunteering", Name: "Activities & Volunteering", ExportName: "Activities and Volunteering" },
  { Key: "RecentCertifications", Name: "Recent Certifications", ExportName: "Recent Certifications" },
  { Key: "CareerCertificationsExaminations", Name: "Career Certifications", ExportName: "Career Certifications & Examinations" },
  { Key: "PeerReviews", Name: "Scholarly Service (Peer Reviews)", ExportName: "Scholarly Service" },
  { Key: "YouTubeCourses", Name: "YouTube Courses", ExportName: "Educational Content & Courses" },
  { Key: "WorkExperience", Name: "Work Experience", ExportName: "WORK EXPERIENCE" },
  { Key: "DesktopWebMobileApplications", Name: "Applications", ExportName: "Desktop, Web, and Mobile Applications" },
  { Key: "Freelance", Name: "Freelance Stats", ExportName: "Freelance" },
  { Key: "Judgment", Name: "Judgment", ExportName: "Judgment" },
  { Key: "Competitions", Name: "Competitions", ExportName: "Competitions" },
];

// The guide sections mirroring the classic export modal's comprehensive
// guide: every option, grouped exactly like the classic's guide tab.
export const WordGuideGroups = [
  { Key: "layout", Title: "1. Layout & Theme", Selects: ["Font", "Size", "Color", "Paper", "Margin", "HeadingScale", "ParagraphSpacing"], Flags: ["IsTight", "JustifyText", "HighContrast", "RemoveShadows"] },
  { Key: "content", Title: "2. Content & Format", Selects: ["DoiStyle", "DateFormat", "BulletStyle", "PubLimit", "Watermark", "FilenameSuffix", "TargetPosition", "PreparedFor"], Flags: ["IncludePhoto", "ShowUrls", "SmartUrls", "Grayscale", "NoArabic", "CleanWhitespace", "UppercaseHeadings", "HeadingBorders", "Pagebreaks", "Closing", "HideStats", "StableTables"] },
  { Key: "advanced", Title: "3. Advanced & ATS", Selects: [], Flags: ["CareerSnapshot", "UrlDirectory", "AcronymGlossary", "BoldActions", "HighlightSkills", "ConfidentialityNotice", "QrCode", "Toc", "HighlightTopTier", "HighlightMetrics", "AtsInject", "ExcludeDob", "ExcludeDemographics", "RemoveDois", "FlattenSnapshot", "ExcludeExternal", "ExcludeFreelance", "HighlightName", "CompactEdu", "ExcludeCoursework"], Texts: [{ Label: "Job Description Matcher (Optional)", Tip: "Paste a target job description to automatically highlight matching skills and inject keywords into the ATS block." }] },
  { Key: "executive", Title: "4. Executive Polish", Selects: ["ContactLayout", "DocumentLanguage", "FooterVersion"], Flags: ["BwLinks", "OrphanControl", "ReplacePresent", "StripRedundant", "SectionNumbers", "SummaryBullets", "FontKerning", "HideMorePhotos", "FormalRanges", "CleanEmpty", "RemoveDesigner", "HighlightFirstAuthor", "YearsOnly", "RemoveEmpty", "FlattenSkills", "NoUnderlines", "ExcludeSocials", "MonoBadges", "ExcludeTimeNotes", "ConsistentIndent", "ItemDividers", "NameFooter", "DocumentControl"] },
];

// Resolve a guide entry's display info (label and tip) for one select key.
export function GetSelectGuideEntry(SelectKey) {
  // Map every guide-relevant select key to its label and tip text.
  const map = {
    Font: { Label: "Font Family", Tip: "Selects the primary typeface (e.g., Calibri, Arial). Calibri is the gold standard for ATS parsing." },
    Size: { Label: "Font Size", Tip: "Adjusts the base text size for the entire document (e.g., 11pt, 12pt)." },
    Color: { Label: "Accent Color", Tip: "Sets the theme color for headings, links, and accents (e.g., #000000, Navy Blue). Black is safest for strict ATS." },
    Paper: { Label: "Paper Size", Tip: "Defines the physical page dimensions (e.g., US Letter, A4)." },
    Margin: { Label: "Page Margins", Tip: "Controls the white space around the page edges (e.g., 0.75in, 1in)." },
    HeadingScale: { Label: "Heading Scale", Tip: "Controls the visual scale and prominence of section headings (e.g., Compact, Standard)." },
    ParagraphSpacing: { Label: "Paragraph Spacing", Tip: "Controls spacing between paragraphs and list items (e.g., Standard, Comfortable)." },
    DoiStyle: { Label: "DOI / Citation Links", Tip: "Controls how academic DOIs are displayed (e.g., Show as Links, Plain Text, or Hide)." },
    DateFormat: { Label: "Date Format", Tip: "Standardizes employment and publication dates to a consistent format (e.g., Month YYYY, MM/YYYY)." },
    BulletStyle: { Label: "Bullet Style", Tip: "Changes list markers (e.g., Standard Disc, Professional Dash, or None)." },
    PubLimit: { Label: "Publication Limit", Tip: "Truncates extensive publication lists (e.g., Last 3 Years, Top 10)." },
    Watermark: { Label: "Document Status Watermark", Tip: "Overlays a faint watermark across every page (e.g., DRAFT, CONFIDENTIAL)." },
    FilenameSuffix: { Label: "File Name Suffix", Tip: "Appends custom text to the downloaded filename (e.g., Academic_2026)." },
    TargetPosition: { Label: "Target Position (Optional)", Tip: "Injects a targeted job title below your name (e.g., Senior AI Computer Vision Engineer)." },
    PreparedFor: { Label: "Prepared For (Optional)", Tip: "Prints a dedication line above your name (e.g., Prepared for: Stanford University)." },
    ContactLayout: { Label: "Contact Layout", Tip: "Controls how contact information is arranged (e.g., Inline Centered, Stacked Left)." },
    DocumentLanguage: { Label: "Document Language", Tip: "Sets the HTML language attribute (e.g., en-US, ar-EG)." },
    FooterVersion: { Label: "Footer Version (Optional)", Tip: "Adds a version label to the footer (e.g., v2.0)." },
  };
  return map[SelectKey] || null;
}

// ---------------------------------------------------------------------------
// The default options object (mirrors the classic modal's initial state).
// ---------------------------------------------------------------------------

// Build the default flag values from the checkbox catalog.
function BuildDefaultFlags() {
  // Reduce the catalog into a key/default map.
  const flags = {};
  for (const option of WordCheckboxOptions) {
    flags[option.Key] = option.Default;
  }
  return flags;
}

// The complete default options object.
export const DefaultWordOptions = {
  Font: WordFontOptions.find((option) => option.IsDefault).Value,
  Size: WordSizeOptions.find((option) => option.IsDefault).Value,
  Color: WordColorOptions.find((option) => option.IsDefault).Value,
  Paper: WordPaperOptions.find((option) => option.IsDefault).Value,
  Margin: WordMarginOptions.find((option) => option.IsDefault).Value,
  HeadingScale: "standard",
  ParagraphSpacing: "standard",
  DoiStyle: "show",
  DateFormat: "original",
  BulletStyle: "disc",
  PubLimit: "all",
  Watermark: "none",
  ContactLayout: "inline",
  DocumentLanguage: "en-US",
  FilenameSuffix: "",
  TargetPosition: "",
  PreparedFor: "",
  FooterVersion: "",
  JobDescription: "",
  QrDataUri: "",
  Sections: Object.fromEntries(WordSectionCatalog.map((section) => [section.Key, true])),
  ...BuildDefaultFlags(),
};

// ---------------------------------------------------------------------------
// Shared text-processing helpers (ports of the classic's option semantics).
// ---------------------------------------------------------------------------

// Convert a margin string into Word-compatible point values.
export function ConvertMarginToPoints(MarginString) {
  // Inches convert at 72 points per inch.
  if (MarginString.includes("in")) {
    return (parseFloat(MarginString) * 72).toFixed(1) + "pt";
  }
  // Millimeters convert at 2.83465 points per millimeter.
  if (MarginString.includes("mm")) {
    return (parseFloat(MarginString) * 2.83465).toFixed(1) + "pt";
  }
  // Centimeters convert at 28.3465 points per centimeter.
  if (MarginString.includes("cm")) {
    return (parseFloat(MarginString) * 28.3465).toFixed(1) + "pt";
  }
  // Points and unknown units pass through unchanged.
  return MarginString;
}

// Escape text for safe HTML interpolation.
function EscapeHtml(Text) {
  // Replace the five significant characters.
  return String(Text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Normalize whitespace when the CleanWhitespace flag is set.
function CleanText(Text, Options) {
  // Collapse runs of whitespace and trim the ends.
  const cleaned = String(Text).replace(/\s+/g, " ").trim();
  // Return the cleaned text or the original when the flag is off.
  return Options.CleanWhitespace ? cleaned : String(Text);
}

// Decode the HTML entities the shared data files may carry. The data is
// authored for the classic view's HTML pipeline, so a text field can hold
// "&amp;" for a literal ampersand; decoding before EscapeHtml keeps the
// exported document from double-escaping them into a visible "&amp;".
function DecodeDataEntities(Text) {
  return String(Text)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

// Strip non-Latin characters when the NoArabic flag is set.
function LatinOnly(Text, Options) {
  // Remove Arabic-script characters plus stray double spaces.
  if (!Options.NoArabic) {
    return Text;
  }
  return Text.replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g, "").replace(/ {2,}/g, " ").trim();
}

// Format a time text according to the date-format and range options.
function FormatTime(TimeText, Options) {
  // Start from the cleaned original.
  let value = CleanText(TimeText, Options);
  // Reduce to years only when YearsOnly is set.
  if (Options.YearsOnly) {
    const years = value.match(/\d{4}/g) || [];
    return years.join(" \u2013 ") || value;
  }
  // Formalize dashes into the word to when FormalRanges is set — the
  // classic's exact replacements: the en dash anywhere, a spaced hyphen
  // (an unspaced "2025-2026" stays a hyphen, like the classic's output).
  if (Options.FormalRanges) {
    value = value.replace(/\u2013/g, " to ").replace(/ - /g, " to ");
  }
  // Apply the selected date format.
  if (Options.DateFormat === "mm-yyyy") {
    return (value.match(/\d{1,2}\/\d{4}/) || [value])[0];
  }
  if (Options.DateFormat === "month-year") {
    const match = value.match(/([A-Za-z]+)\s+(\d{4})/);
    return match ? match[1] + " " + match[2] : value;
  }
  return value;
}

// Extract the four-digit year from a time text.
function YearOf(Entry) {
  // Match the first 19xx/20xx occurrence.
  const match = String(Entry.Time || "").match(/(19|20)\d{2}/);
  return match ? Number(match[0]) : 0;
}

// Pull the DOI out of a publication's links.
function DoiOf(Entry) {
  // Scan the link list for a doi.org URL.
  for (const link of Entry.Links || []) {
    const match = String(link.Url || "").match(/doi\.org\/(.+)$/);
    if (match) {
      return match[1];
    }
  }
  return "";
}

// Beautify a URL for display when SmartUrls is set.
function PrettyUrl(Url, Options) {
  // Strip the protocol and host prefix when enabled.
  if (!Options.SmartUrls) {
    return Url;
  }
  return String(Url).replace(/^https?:\/\//, "").replace(/^www\./, "");
}

// Extract a URL's bare hostname (the classic's directory fallback).
function HostnameOf(Url) {
  try {
    return String(Url).replace(/^[a-z]+:\/\//i, "").split("/")[0].replace(/^www\./, "");
  } catch {
    return String(Url);
  }
}

// Build a link element honoring the URL display flags.
function BuildLink(Url, Label, Options) {
  // Strip redundant link texts like "Click to Open" when asked.
  const text = Options.StripRedundant && /click to open/i.test(Label) ? PrettyUrl(Url, Options) : Label;
  // External platform links disappear when excluded.
  if (Options.ExcludeExternal && /github\.com|youtube\.com|youtu\.be/i.test(Url)) {
    return "";
  }
  return "<a href=\"" + EscapeHtml(Url) + "\">" + EscapeHtml(text) + "</a>";
}

// Render a bullet item, bolding the leading word when BoldActions is set.
function BuildBullet(Text, Options) {
  // Clean and latinize the text first.
  const value = LatinOnly(CleanText(Text, Options), Options);
  // Split off the first word for the bold treatment.
  const match = value.match(/^(\S+)([\s\S]*)$/);
  if (Options.BoldActions && match) {
    return "<li><strong>" + EscapeHtml(match[1]) + "</strong>" + EscapeHtml(match[2]) + "</li>";
  }
  return "<li>" + EscapeHtml(value) + "</li>";
}

// Wrap publication items with the classic timeline classes.
function BuildItem(Title, Meta, BodyHtml) {
  // The classic timeline structure the ported CSS targets (the classic
  // prints the item title as an h3 and the venue as the company div).
  return "<article class=\"resume-timeline-item position-relative mt-2\"><div class=\"resume-timeline-item-header mb-2\">" +
    "<h3 class=\"resume-position-title font-weight-bold mb-1\">" + Title + "</h3>" +
    (Meta ? "<div class=\"resume-company-name ms-auto\">" + Meta + "</div>" : "") +
    "</div>" + (BodyHtml || "") + "</article>";
}

// Build the classic-style links list: each link renders as
// "Label: url" list item (the classic view's RenderTimelineEntry list).
function BuildLinksList(Links, Options) {
  // Map every link to its list item line.
  const items = (Links || []).map((link) => {
    const url = String(link.Url || "");
    if (!url) {
      return "";
    }
    // External platform links disappear when excluded.
    if (Options.ExcludeExternal && /github\.com|youtube\.com|youtu\.be/i.test(url)) {
      return "";
    }
    // The label strips a trailing colon (the classic's convention).
    const label = String(link.Label || "Link").replace(/:\s*$/, "");
    // The visible text honors the smart URL beautifier and the
    // redundant-text stripper exactly like the classic link lines.
    let display = Options.ShowUrls ? url : PrettyUrl(url, Options);
    if (!Options.ShowUrls && Options.StripRedundant && /click to open/i.test(label)) {
      display = PrettyUrl(url, Options);
    }
    // The classic's BoldActions rule bolds the first word of the item's
    // leading text: "Paperback Link:" renders as "<strong>Paperback
    // </strong>Link:". The DOI label renders through an abbr element in
    // the classic, so BoldActions leaves an empty strong there.
    const cleanLabel = CleanText(label, Options);
    let labelHtml;
    if (!Options.BoldActions) {
      labelHtml = EscapeHtml(cleanLabel) + ":";
    } else if (cleanLabel === "DOI") {
      labelHtml = "<strong></strong>DOI: ";
    } else {
      const words = cleanLabel.split(" ");
      const firstWord = words.shift();
      labelHtml = "<strong>" + EscapeHtml(firstWord) + " </strong>" + EscapeHtml(words.join(" ")) + ":";
    }
    return "<li class=\"mb-2\">" + labelHtml + "<a href=\"" + EscapeHtml(url) + "\">" + EscapeHtml(CleanText(display, Options)) + "</a></li>";
  }).filter(Boolean);
  return items.length ? "<div class=\"resume-timeline-item-desc\"><ul>" + items.join("") + "</ul></div>" : "";
}

// Compute the classic view's "(10 mos)" / "(3 yrs 4 mos)" duration suffix
// from a time text — the exact algorithm the classic export runs over
// every .resume-position-time element: skip any text containing
// "Present" (the hold-for-scholarship note counts), parse the first two
// lenient date tokens, and render whole years plus months.
function DurationSuffix(TimeText) {
  const value = String(TimeText || "");
  // The classic skips ranges whose text mentions Present.
  if (/present/i.test(value)) {
    return "";
  }
  // The classic's lenient date matcher: "Aug 13, 2017", "Summer 2024",
  // or a bare "2017".
  const dates = value.match(/([A-Za-z]+ \d{1,2}, \d{4}|[A-Za-z]+ \d{4}|\d{4})/g);
  if (!dates || dates.length < 2) {
    return "";
  }
  const start = new Date(dates[0]);
  const end = new Date(dates[1]);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return "";
  }
  const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
  if (months <= 0) {
    return "";
  }
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  let durationStr = "";
  if (years > 0) {
    durationStr += years + " yr" + (years > 1 ? "s" : "");
  }
  if (remMonths > 0) {
    durationStr += (durationStr ? " " : "") + remMonths + " mo" + (remMonths > 1 ? "s" : "");
  }
  return " (" + durationStr + ")";
}

// Bold venue names from top-tier publishers when HighlightTopTier is set.
function MaybeTopTier(Venue, Options) {
  // The classic's HighlightTopTier rule: venues from the top-tier list
  // get the accent-colored bold inline style on the company div.
  const isTop = /Oxford University Press|Taylor & Francis|IOPScience|IEEE|Nature|Elsevier|Springer|MDPI|Wiley|Frontiers|PeerJ|SAGE/i.test(Venue || "");
  if (Options.HighlightTopTier && isTop) {
    return "<span style=\"font-weight: bold; color: " + EscapeHtml(Options.Color || "#000000") + ";\">" + EscapeHtml(Venue) + "</span>";
  }
  return EscapeHtml(Venue || "");
}

// ---------------------------------------------------------------------------
// The Word-friendly stylesheet (ported verbatim from the classic view).
// ---------------------------------------------------------------------------

// Generate the complete Word-compatible CSS for the chosen options.
export function GetWordFriendlyStyles(Options) {
  // Resolve the base options with defaults.
  const fontFamily = Options.Font || "Calibri, Arial, sans-serif";
  const fontSize = Options.Size || "11pt";
  let accentColor = Options.Color || "#000000";
  if (Options.Grayscale || Options.HighContrast) {
    accentColor = "#000000";
  }
  const paperSize = Options.Paper || "8.5in 11.0in";
  const marginPt = ConvertMarginToPoints(Options.Margin || "0.75in");
  const headingScale = Options.HeadingScale || "standard";
  let paragraphSpacing = Options.ParagraphSpacing || "standard";
  if (Options.IsTight) {
    paragraphSpacing = "compact";
  }
  // Resolve the heading sizes per scale.
  let h1Size = "18pt";
  let h2Size = "14pt";
  let h3Size = "12pt";
  let h4Size = "11pt";
  if (headingScale === "compact") {
    h1Size = "16pt";
    h2Size = "12.5pt";
    h3Size = "11pt";
    h4Size = "10.5pt";
  }
  if (headingScale === "executive") {
    h1Size = "20pt";
    h2Size = "15pt";
    h3Size = "13pt";
    h4Size = "11.5pt";
  }
  // Resolve the spacing variables per paragraph spacing.
  let bodyLineHeight = "1.15";
  let pMargin = "0 0 6pt 0";
  let liMargin = "3pt";
  let timelineMargin = "8pt";
  let timelinePadding = "3pt 0";
  let timeMargin = "0 0 4pt 0";
  let h1Margin = "0 0 8pt 0";
  let h2Margin = "12pt 0 5pt 0";
  let h2Padding = "2pt";
  let h3Margin = "8pt 0 3pt 0";
  let h4Margin = "5pt 0 2pt 0";
  if (paragraphSpacing === "compact") {
    bodyLineHeight = "1.05";
    pMargin = "0 0 2pt 0";
    liMargin = "0";
    timelineMargin = "3pt";
    h1Margin = "0";
    h2Margin = "5pt 0 2pt 0";
    h2Padding = "1pt";
  }
  if (paragraphSpacing === "comfortable") {
    bodyLineHeight = "1.25";
    pMargin = "0 0 10pt 0";
    liMargin = "5pt";
    timelineMargin = "12pt";
    h1Margin = "0 0 10pt 0";
    h2Margin = "16pt 0 7pt 0";
    h2Padding = "4pt";
  }
  if (Options.IsTight) {
    bodyLineHeight = "1.0";
    pMargin = "0 0 1pt 0";
    liMargin = "0";
    timelineMargin = "2pt";
    h1Margin = "0";
    h2Margin = "4pt 0 1pt 0";
    h2Padding = "0";
  }
  const textAlign = Options.JustifyText ? "justify" : "left";
  const h2Transform = Options.UppercaseHeadings ? "uppercase" : "none";
  const h2Border = Options.HeadingBorders ? ("1pt solid " + accentColor) : "none";
  // Resolve the optional CSS fragments.
  let linkCss = "a { color: " + accentColor + "; text-decoration: underline; }";
  if (Options.ShowUrls) {
    linkCss += " a::after { content: \" [\" attr(href) \"]\"; font-size: 0.8em; color: #555555; word-break: break-all; }";
  }
  let bulletCss = "ul, ol { list-style-type: disc !important; } li { list-style-type: disc !important; }";
  if (Options.BulletStyle === "dash" || Options.BulletStyle === "none") {
    bulletCss = "ul, ol, li { list-style: none !important; list-style-type: none !important; }";
  }
  if (Options.BulletStyle === "dash") {
    bulletCss += " li:before { content: \"- \"; }";
  }
  const pageBreakCss = Options.Pagebreaks ? "h2.resume-section-title { page-break-before: always; } h2.resume-section-title:first-of-type { page-break-before: auto; }" : "";
  const grayscaleCss = Options.Grayscale ? ".badge, .repo-badge, .skill-pill, .skill-tag, .tech-tag { background: transparent !important; color: #000000 !important; border: 1px solid #000000 !important; }" : "";
  let doiCss = "";
  if (Options.DoiStyle === "hide") {
    doiCss = "a.doi-link, .doi-link { display: none !important; }";
  }
  if (Options.DoiStyle === "plain") {
    doiCss = "a.doi-link { text-decoration: none !important; color: #000000 !important; border: none !important; }";
  }
  const kerningCss = Options.FontKerning ? "body { font-feature-settings: \"kern\", \"liga\", \"clig\"; text-rendering: optimizeLegibility; }" : "";
  const orphanCss = Options.OrphanControl ? "p, li, h2, h3, h4 { orphans: 3; widows: 3; }" : "";
  const bwLinkCss = Options.BwLinks ? "a { color: #000000 !important; }" : "";
  const noUnderlinesCss = Options.NoUnderlines ? "a { text-decoration: none !important; }" : "";
  const monoBadgesCss = Options.MonoBadges ? ".badge, .skill-tag, .tech-tag, .skill-pill, .repo-badge { background: transparent !important; color: #000000 !important; border: 1px solid #666666 !important; }" : "";
  const consistentIndentCss = Options.ConsistentIndent ? "ul, ol { padding-left: 18pt !important; }" : "";
  const itemDividersCss = Options.ItemDividers ? ".resume-timeline-item { border-bottom: 1px solid #d1d5db; padding-bottom: 6pt; margin-bottom: 8pt; }" : "";
  const removeShadowsCss = Options.RemoveShadows ? "* { box-shadow: none !important; text-shadow: none !important; }" : "";
  const stableTablesCss = Options.StableTables ? "table { table-layout: fixed !important; } td, th { word-wrap: break-word; vertical-align: top !important; }" : "";
  const highContrastCss = Options.HighContrast ? "h1, h2, h3, h4, a, strong { color: #000000 !important; }" : "";
  // Return the complete CSS string (the classic's exact rule set).
  return "@page { size: " + paperSize + "; margin: " + marginPt + "; } " +
    "@page WordSection1 { size: " + paperSize + "; margin: " + marginPt + "; mso-page-margin-top: " + marginPt + "; mso-page-margin-bottom: " + marginPt + "; mso-page-margin-left: " + marginPt + "; mso-page-margin-right: " + marginPt + "; mso-header-margin: 36pt; mso-footer-margin: 36pt; } " +
    "div.WordSection1 { page: WordSection1; margin: 0; padding: 0; } " +
    "html, body { margin: 0; padding: 0; } " +
    "body { font-family: " + fontFamily + "; font-size: " + fontSize + "; line-height: " + bodyLineHeight + "; color: #000000; text-align: left; } " +
    "h1 { font-size: " + h1Size + "; font-weight: bold; margin: " + h1Margin + "; text-align: center; color: " + accentColor + "; } " +
    "h2 { font-size: " + h2Size + "; font-weight: bold; margin: " + h2Margin + "; text-transform: " + h2Transform + "; border-bottom: " + h2Border + "; padding-bottom: " + h2Padding + "; text-align: left; color: " + accentColor + "; } " +
    "h3 { font-size: " + h3Size + "; font-weight: bold; margin: " + h3Margin + "; text-align: left; color: #000000; } " +
    "h4 { font-size: " + h4Size + "; font-weight: bold; margin: " + h4Margin + "; text-align: left; color: #000000; } " +
    "p { font-size: " + fontSize + "; margin: " + pMargin + "; line-height: " + bodyLineHeight + "; text-align: " + textAlign + "; } " +
    bulletCss + " li { font-size: " + fontSize + "; margin-bottom: " + liMargin + "; line-height: " + bodyLineHeight + "; text-align: " + textAlign + "; } " +
    linkCss + " " + doiCss + " " + noUnderlinesCss + " " + kerningCss + " " + orphanCss + " " + bwLinkCss + " " + monoBadgesCss + " " + consistentIndentCss + " " + itemDividersCss + " " + removeShadowsCss + " " + stableTablesCss + " " + highContrastCss + " " + grayscaleCss + " " + pageBreakCss + " " +
    ".resume-timeline-item { margin-bottom: " + timelineMargin + "; padding: " + timelinePadding + "; border-left: none !important; background-color: transparent !important; } " +
    ".resume-timeline-item-header { margin-bottom: 2pt !important; } " +
    ".resume-position-title { margin: 0 0 1pt 0; font-size: 11.5pt; font-weight: bold; } " +
    ".resume-company-name { margin: 0 0 1pt 0; font-size: 11pt; font-style: italic; } " +
    ".resume-position-time { margin: " + timeMargin + "; font-weight: normal; color: #333333; font-size: 10pt; } " +
    "img { max-width: 100%; height: auto; border: none; } " +
    "ul, ol { margin-top: 0 !important; padding-top: 0 !important; } " +
    "li:first-child { margin-top: 0 !important; padding-top: 0 !important; } " +
    "p:first-child { margin-top: 0 !important; } " +
    ".journal-item { margin-bottom: 4pt !important; } " +
    ".journal-name { margin: 0 !important; } " +
    ".resume-timeline-item-desc > ul { margin-top: 0 !important; } " +
    ".toc-line { margin: 0 0 2pt 0; } " +
    ".footer-line { text-align: center; color: #555555; font-size: 9pt; margin: 4pt 0 0 0; } " +
    "table { border-collapse: collapse; width: 100%; margin-bottom: 6pt; } " +
    "td, th { border: 1px solid #000000; padding: 4pt; } " +
    "a[href*=\"doi.org\"], .doi-link { word-break: break-all; }";
}

// ---------------------------------------------------------------------------
// The document body builder (the classic's sections, from the shared data).
// ---------------------------------------------------------------------------

// Filter the publication list per the PubLimit option.
function ApplyPubLimit(Entries, Options) {
  // All publications pass through unchanged.
  if (Options.PubLimit === "all") {
    return Entries;
  }
  // The top-10-most-recent preset.
  if (Options.PubLimit === "10") {
    return [...Entries].sort((a, b) => YearOf(b) - YearOf(a)).slice(0, 10);
  }
  // The rolling-year windows.
  const years = Options.PubLimit === "3y" ? 3 : 5;
  const cutoff = new Date().getFullYear() - years;
  return Entries.filter((entry) => YearOf(entry) >= cutoff);
}

// Render one publication list section.
function BuildPublications(Entries, Options) {
  // Read the session-cached citation counts and work ids (live badge
  // parity with the classic's per-paper citation badges; absent offline).
  let citedByTitle = null;
  let workIdByTitle = null;
  try {
    const cached = JSON.parse(window.sessionStorage.getItem("cv-scholar-api") || "null");
    if (cached && cached.Data && cached.Data.WorksInventory) {
      citedByTitle = cached.Data.WorksInventory.CitedByTitle || null;
      workIdByTitle = cached.Data.WorksInventory.WorkIdByTitle || null;
    }
  } catch {
    citedByTitle = null;
  }
  // Map each entry to the classic timeline structure.
  return ApplyPubLimit(Entries, Options).map((entry) => {
    // The DOI renders once, through the entry's links list ("DOI:
    // doi.org/…"), exactly like the classic's timeline entries.
    // The live citation badge line, exactly like the classic's badge: the
    // per-paper OpenAlex work link with the count as the anchor text.
    let badgeLine = "";
    if (citedByTitle) {
      const key = String(entry.Title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const count = citedByTitle[key];
      if (Number.isFinite(count)) {
        const workId = workIdByTitle && workIdByTitle[key];
        const href = workId ? "https://openalex.org/" + workId : "https://scholar.google.com/citations?user=S_EDE0QAAAAJ";
        badgeLine = " <a class=\"citation-badge\" href=\"" + EscapeHtml(href) + "\" title=\"" + count + " citations (Semantic Scholar)\">" + count + "</a>";
      }
    }
    // The full links list, exactly like the classic's timeline entries.
    const linksList = BuildLinksList(entry.Links, Options);
    // Compose the item: title, venue, time + badge, and the links.
    return BuildItem(
      EscapeHtml(CleanText(entry.Title, Options)),
      MaybeTopTier(entry.Venue, Options),
      "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(entry.Time, Options)) + badgeLine + "</div>" + linksList,
    );
  }).join("");
}

// Build the skills section (flat paragraph or categorized list).
function BuildSkills(Options) {
  // The flat single-paragraph variant: exactly the classic's flatten —
  // every tag joined by ", " with no category labels.
  if (Options.FlattenSkills) {
    const all = Skills.flatMap((category) => category.Items).join(", ");
    return "<p>" + EscapeHtml(all) + "</p>";
  }
  // The categorized list with optional hard-skill bolding.
  return Skills.map((category) => {
    // Render each item, bolding short hard skills when asked.
    const items = category.Items.map((item) => {
      if (Options.HighlightSkills && item.split(" ").length <= 3) {
        return "<li><strong>" + EscapeHtml(item) + "</strong></li>";
      }
      return "<li>" + EscapeHtml(item) + "</li>";
    }).join("");
    return "<h4>" + EscapeHtml(category.Category) + "</h4><ul>" + items + "</ul>";
  }).join("");
}

// Build the experience section from the profile data (with the classic's
// formalized ranges, time-note handling, and duration suffixes).
function BuildExperience(Options) {
  // Map each role to the classic timeline structure.
  return (Profile.Experience || []).map((role) => {
    // Render the role bullets when present.
    const bullets = (role.Bullets || []).filter(Boolean).map((bullet) => BuildBullet(bullet, Options)).join("");
    // The classic computes the duration from the raw text INCLUDING the
    // time note ("Present as Hold…" skips the suffix), then drops the note
    // from the exported line when ExcludeTimeNotes is set.
    const rawTime = String(role.Time || "") + (role.TimeNote ? " " + role.TimeNote : "");
    const shownTime = FormatTime(role.Time, Options) + (Options.ExcludeTimeNotes ? "" : (role.TimeNote ? " " + role.TimeNote : ""));
    const time = shownTime + DurationSuffix(rawTime);
    return BuildItem(
      EscapeHtml(CleanText(role.Title, Options)),
      EscapeHtml(CleanText(role.Org || "", Options)),
      "<div class=\"resume-position-time\">" + EscapeHtml(time) + "</div>" +
        (bullets ? "<div class=\"resume-timeline-item-desc\"><ul>" + bullets + "</ul></div>" : ""),
    );
  }).join("");
}

// Build the education section from the profile data (mirroring the
// classic template: every degree's detail bullets, the WES badge's links
// and description, and the classic's duration suffixes).
function BuildEducation(Options) {
  // Map each degree to a timeline item.
  return (Profile.Education || []).map((degree) => {
    // Compact education drops the institution details line.
    const meta = Options.CompactEdu ? "" : EscapeHtml(CleanText(degree.Org || "", Options));
    // The time line gains the classic's formalized range and computed
    // duration suffix.
    const time = FormatTime(degree.Time || "", Options) + DurationSuffix(degree.Time || "");
    // The degree's detail bullets (Country, GPA, thesis, coursework…).
    const bullets = (degree.Bullets || []).filter(Boolean).map((bullet) => BuildBullet(bullet, Options)).join("");
    // The WES badge lines: verification badge + evidence links.
    const badgeLinks = [];
    if (degree.BadgeUrl) {
      badgeLinks.push("<div class=\"resume-position-time\">Verification Badge: <a href=\"" + EscapeHtml(degree.BadgeUrl) + "\">Click to Open</a></div>");
    }
    if (degree.BadgeEvidenceUrl) {
      badgeLinks.push("<div class=\"resume-position-time\">Badge Evidence: <a href=\"" + EscapeHtml(degree.BadgeEvidenceUrl) + "\">Click to Open</a></div>");
    }
    // The WES badge description paragraph (blockquote in the classic).
    const badgeDescription = degree.Description
      ? "<div class=\"resume-timeline-item-desc\"><p>" + EscapeHtml(DecodeDataEntities(CleanText(degree.Description, Options))) + "</p></div>"
      : "";
    // The embedded WES badge image itself (base64, 128px like the classic).
    const badgeImage = degree.BadgeUrl && Options.Images && Options.Images.WesBadge
      ? "<p style=\"text-align:center\"><img alt=\"WES badge\" src=\"" + Options.Images.WesBadge + "\" style=\"width:128px;height:128px\"></p>"
      : "";
    return BuildItem(
      EscapeHtml(CleanText(degree.Title, Options)),
      meta,
      "<div class=\"resume-position-time\">" + EscapeHtml(time) + "</div>" +
        badgeLinks.join("") +
        (bullets ? "<div class=\"resume-timeline-item-desc\"><ul>" + bullets + "</ul></div>" : "") +
        badgeDescription +
        badgeImage,
    );
  }).join("");
}

// Build the awards section from the profile data (the classic renders
// each award's From line, its long selection note with the runtime
// duration suffix, and its certification/announcement/profile links).
function BuildAwards(Options) {
  // Map each award to a timeline item.
  return (Profile.Awards || []).map((award) => {
    // The award's detail bullets (citation and conferral notes).
    const bullets = (award.Bullets || []).filter(Boolean).map((bullet) => BuildBullet(bullet, Options)).join("");
    // The award's links (certification, announcement, profile, badge).
    const links = (award.Links || []).map((link) => {
      // The classic renders these as "Label: <a>Open or Download</a>" lines.
      const label = String(link.Label || "").replace(/:\s*$/, "");
      const display = /open or download/i.test(String(link.DisplayText || "")) ? "Open or Download" : (link.DisplayText || link.Label || "Open");
      return "<div class=\"resume-position-time\">" + EscapeHtml(CleanText(label, Options)) +
        ": <a href=\"" + EscapeHtml(link.Url) + "\">" + EscapeHtml(CleanText(display, Options)) + "</a></div>";
    }).join("");
    // The classic's duration suffix (computed on the full raw text, so
    // the "2025-2026 academic year" in a selection note yields "(1 yr)").
    const time = FormatTime(award.Time || "", Options) + DurationSuffix(award.Time || "");
    // The award's emblem image (base64, 128px like the classic view — only
    // the Student Champion award carries one).
    const emblemImage = award.Image && Options.Images && Options.Images.ChampionEmblem
      ? "<p style=\"text-align:center\"><img alt=\"emblem\" src=\"" + Options.Images.ChampionEmblem + "\" style=\"width:128px;height:128px\"></p>"
      : "";
    return BuildItem(
      EscapeHtml(CleanText(award.Title, Options)),
      EscapeHtml(CleanText(award.Org || "", Options)),
      (bullets ? "<div class=\"resume-timeline-item-desc\"><ul>" + bullets + "</ul></div>" : "") +
        "<div class=\"resume-position-time\">" + EscapeHtml(time) + "</div>" +
        links +
        emblemImage,
    );
  }).join("");
}

// Build the scholar rankings block: the classic always renders the intro
// paragraph and the full nine-column table with certificate links (the
// FlattenSnapshot and HideStats flags never touch this table — exactly
// like the classic view's document).
function BuildRankings(Options) {
  // The intro paragraph from the shared data.
  const intro = ScholarRankings.Intro
    ? "<p class=\"resume-section-content\">" + EscapeHtml(CleanText(ScholarRankings.Intro, Options)) + "</p>"
    : "";
  // The full table with the classic's nine columns.
  const rows = (ScholarRankings.Rows || []).map((row) => {
    // The certificate cell renders a Download link when present.
    const certificate = row.CertificateUrl
      ? "<td><a class=\"doi-link\" href=\"" + EscapeHtml(row.CertificateUrl) + "\">Download</a></td>"
      : "<td></td>";
    return "<tr><td>" + EscapeHtml(row.Topic || "") + "</td><td>" + EscapeHtml(row.Window || "") +
      "</td><td>" + EscapeHtml(String(row.WorldRank || "")) + "</td><td>" + EscapeHtml(String(row.NationalRank || "")) +
      "</td><td>" + EscapeHtml(String(row.Percentile || "")) + "</td><td>" + EscapeHtml(String(row.ImpactScore || "")) +
      "</td><td>" + EscapeHtml(String(row.DIndex || "")) + "</td><td>" + EscapeHtml(String(row.HIndex || "")) +
      "</td>" + certificate + "</tr>";
  }).join("");
  const table = "<table><thead><tr>" +
    ["Research Topic", "Window", "World Rank", "National Rank", "Percentile", "Impact Score", "D-Index", "H-Index", "Certificate"]
      .map((header) => "<th>" + EscapeHtml(header) + "</th>").join("") +
    "</tr></thead><tbody>" + rows + "</tbody></table>";
  return intro + table;
}

// Build the projects section with the classic's per-project description
// and full links list (the shared data field is Description).
function BuildProjects(Options) {
  // Map each project to the classic's repo-item layout: the title, an
  // inline meta line carrying the category badge chip and the link
  // labels (the export CSS flattens the chips to text), then the
  // description paragraph — the classic view's repo-item structure.
  return Projects.map((project) => {
    // The inline link labels (the classic renders bare labels, not
    // "label: url" lines, inside the repo meta row).
    const links = (project.Links || []).map((link) => {
      const url = String(link.Url || "");
      if (!url) {
        return "";
      }
      if (Options.ExcludeExternal && /github\.com|youtube\.com|youtu\.be/i.test(url)) {
        return "";
      }
      return "<a href=\"" + EscapeHtml(url) + "\">" + EscapeHtml(CleanText(link.Label || "Link", Options)) + "</a>";
    }).filter(Boolean).join(" ");
    const badge = project.Badge && project.Badge.Text
      ? "<span class=\"repo-badge\">" + EscapeHtml(CleanText(project.Badge.Text, Options)) + "</span> "
      : "";
    // The description paragraph (field name matches the shared data).
    const description = project.Description
      ? "<div class=\"repo-desc resume-timeline-item-desc\"><p>" + EscapeHtml(DecodeDataEntities(CleanText(project.Description, Options))) + "</p></div>"
      : "";
    return "<article class=\"resume-timeline-item position-relative repo-item\">" +
      "<div class=\"repo-content\">" +
      "<div class=\"repo-title resume-position-title\">" + EscapeHtml(CleanText(project.Title, Options)) + "</div>" +
      ((badge || links) ? "<div class=\"repo-meta resume-position-time\">" + badge + links + "</div>" : "") +
      description +
      "</div></article>";
  }).join("");
}

// Build a certifications section (the recent-certifications entries
// carry TimeBlocks: per-line date text plus open-or-download links —
// the exact fields the classic renders).
function BuildCertifications(Entries, Options) {
  // Map each certificate to a timeline item.
  return Entries.map((entry) => {
    // The time blocks: each renders its text, and blocks with a URL
    // render as a "Text: link" line like the classic.
    const blocks = (entry.TimeBlocks || []).map((block) => {
      if (block.Url) {
        const label = String(block.Text || "").replace(/:\s*$/, "");
        return "<div class=\"resume-position-time\">" + EscapeHtml(CleanText(label, Options)) +
          ": <a href=\"" + EscapeHtml(block.Url) + "\">" + EscapeHtml(CleanText(block.LinkLabel || "Open", Options)) + "</a></div>";
      }
      return "<div class=\"resume-position-time\">" + EscapeHtml(CleanText(block.Text || "", Options)) + "</div>";
    }).join("");
    // Career certifications keep their plain Time line.
    const fallback = entry.Time ? "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(entry.Time, Options)) + "</div>" : "";
    return BuildItem(
      EscapeHtml(CleanText(entry.Title, Options)),
      EscapeHtml(CleanText(entry.Issuer || "", Options)),
      blocks || fallback,
    );
  }).join("");
}

// Build the books section.
function BuildBooks(Options) {
  // Map each book to a timeline item with its full links list.
  return Books.map((book) => BuildItem(
    EscapeHtml(CleanText(book.Title, Options)),
    EscapeHtml(CleanText(book.Publisher || book.Venue || "", Options)),
    "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(book.Time || "", Options)) + "</div>" +
      BuildLinksList(book.Links, Options),
  )).join("");
}

// Build the talks section (the shared data carries Descriptions lines
// and a link block URL/label — exactly what the classic renders).
function BuildTalks(Options) {
  // Map each talk to a timeline item.
  return ConferenceTalks.map((talk) => {
    // The talk's description lines (presented paper, dates, etc.).
    const lines = (talk.Descriptions || []).filter(Boolean).map((line) => BuildBullet(line, Options)).join("");
    // The trailing link block (the organization's site).
    const linkBlock = talk.LinkBlockUrl
      ? "<div class=\"resume-timeline-item-desc\"><ul><li>" +
        EscapeHtml(CleanText(talk.LinkBlockLabel || "Link", Options)).replace(/\s*\(Click to Open\)\s*$/i, "") +
        ": <a href=\"" + EscapeHtml(talk.LinkBlockUrl) + "\">" + EscapeHtml(CleanText(talk.LinkBlockLabel || "Link", Options)) + "</a></li></ul></div>"
      : "";
    return BuildItem(
      EscapeHtml(CleanText(talk.Title, Options)),
      EscapeHtml(CleanText(talk.Venue || "", Options)),
      (lines ? "<div class=\"resume-timeline-item-desc\"><ul>" + lines + "</ul></div>" : "") + linkBlock,
    );
  }).join("");
}

// Drop the placeholder junk that survives in some scraped data fields.
function CleanJunk(Text) {
  // Remove HTML-extraction placeholders and comment markers.
  return String(Text || "").replace(/-->\s*<!--/g, "").replace(/\s{2,}/g, " ").trim();
}

// Build a links row honoring the URL display flags.
function BuildLinksRow(Links, Options) {
  // Map each link through the shared builder and join with spaces.
  const links = (Links || [])
    .map((link) => BuildLink(link.Url, link.Label, Options))
    .filter(Boolean)
    .join(" ");
  return links ? "<div class=\"resume-timeline-item-desc\"><p>" + links + "</p></div>" : "";
}

// Build the scientific interests section from the shared data.
function BuildSciInterests(Options) {
  // Render every interest as a bullet item.
  const items = SciInterests
    .map((interest) => interest.Name)
    .filter(Boolean)
    .map((name) => "<li>" + EscapeHtml(CleanText(name, Options)) + "</li>")
    .join("");
  return items ? "<ul>" + items + "</ul>" : "";
}

// Build the languages section from the shared data.
function BuildLanguages(Options) {
  // Render each language with its proficiency level.
  const items = Languages
    .map((language) => language.Name + (language.Level ? " (" + language.Level + ")" : ""))
    .map((line) => "<li>" + EscapeHtml(CleanText(line, Options)) + "</li>")
    .join("");
  return items ? "<ul>" + items + "</ul>" : "";
}

// Build the patents section from the shared data.
function BuildPatents(Options) {
  // Map each patent to a timeline item with its registry link.
  return Patents.map((patent) => {
    // The classic renders the patent's link line with the raw URL as the
    // visible text ("Link: patents.google.com/…"), unshortened.
    const link = patent.Url
      ? "<div class=\"resume-timeline-item-desc\"><ul><li class=\"mb-2\"><strong></strong>Link: <a href=\""
        + EscapeHtml(patent.Url) + "\">" + EscapeHtml(CleanText(patent.Url, Options)) + "</a></li></ul></div>"
      : "";
    return BuildItem(
      EscapeHtml(CleanText(patent.Title, Options)),
      EscapeHtml(CleanText(patent.Type || "", Options)),
      link,
    );
  }).join("");
}

// Build the graduate mentorship section from the shared data (each
// mentee's time line, focus, description, detail lines, and bullets).
function BuildMentorships(Options) {
  // Map each mentorship to a timeline item.
  return Mentorships.map((mentorship) => {
    // The focus line renders above the description when present.
    const focus = mentorship.Focus ? "<p><strong>" + EscapeHtml(CleanText(mentorship.Focus, Options)) + "</strong></p>" : "";
    const description = mentorship.Description ? "<p>" + EscapeHtml(DecodeDataEntities(LatinOnly(CleanText(mentorship.Description, Options), Options))) + "</p>" : "";
    // The time line and the extra detail lines from the shared data.
    const time = mentorship.Time
      ? "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(mentorship.Time, Options)) + "</div>"
      : "";
    const details = (mentorship.Details || []).filter(Boolean).map((line) => BuildBullet(line, Options)).join("");
    // The mentee's supplementary bullets.
    const bullets = (mentorship.Bullets || []).filter(Boolean).map((line) => BuildBullet(line, Options)).join("");
    return BuildItem(
      EscapeHtml(CleanText(mentorship.Title, Options)),
      EscapeHtml(CleanText(mentorship.Org || "", Options)),
      time +
        "<div class=\"resume-timeline-item-desc\">" + focus + description +
        ((details || bullets) ? "<ul>" + details + bullets + "</ul>" : "") +
        "</div>",
    );
  }).join("");
}

// Build the communities section from the shared data.
function BuildCommunities(Options) {
  // Map each community membership to a timeline item.
  return Communities.map((community) => {
    // The classic renders the membership term and link as a plain
    // bullet list (the Bullets field), followed by the link line.
    const bullets = (community.Bullets || []).filter(Boolean).map((bullet) => BuildBullet(bullet, Options)).join("");
    return BuildItem(
      EscapeHtml(CleanText(community.Title, Options)),
      EscapeHtml(CleanText(community.Org || "", Options)),
      (bullets ? "<div class=\"resume-timeline-item-desc\"><ul>" + bullets + "</ul></div>" : "") +
        BuildLinksRow(community.Links, Options),
    );
  }).join("");
}

// Build the scientific academies section (each program's description,
// cohort/date details, and links — mirroring the classic template).
function BuildAcademies(Options) {
  // Map each academy program to a timeline item.
  return Academies.map((academy) => {
    // The program's detail lines (cohort and dates).
    const details = (academy.Details || []).filter((line) => line && !/^\s*-->\s*<!--\s*$/.test(line))
      .map((line) => BuildBullet(line, Options)).join("");
    // The program's description paragraph from the shared data.
    const description = academy.Description
      ? "<div class=\"resume-timeline-item-desc\"><p>" + EscapeHtml(DecodeDataEntities(CleanText(academy.Description, Options))) + "</p></div>"
      : "";
    return BuildItem(
      EscapeHtml(CleanText(academy.Title, Options)),
      EscapeHtml(CleanText(academy.Org || "", Options)),
      description +
        (details ? "<div class=\"resume-timeline-item-desc\"><ul>" + details + "</ul></div>" : "") +
        BuildLinksList(academy.Links, Options),
    );
  }).join("");
}

// Build the teaching experience section from the shared data.
function BuildTeaching(Options) {
  // Map each teaching role to a timeline item; every detail line renders
  // as its own time line exactly like the classic's resume-position-time
  // divs (formalized ranges + runtime duration suffixes), with link lines
  // paired to the course's Links in order.
  return Teaching.map((course) => {
    const links = course.Links || [];
    let next = 0;
    const lines = (course.Details || [])
      .map((line) => CleanJunk(line))
      .filter(Boolean)
      .map((line) => {
        // A "…: Click to Open" line pairs with the next link entry.
        if (/:\s*click to open\s*$/i.test(line) && next < links.length) {
          const link = links[next++];
          const label = line.replace(/:\s*Click to Open\s*$/i, "");
          return "<div class=\"resume-position-time\">" + EscapeHtml(CleanText(FormatTime(label, Options), Options)) +
            ": <a href=\"" + EscapeHtml(link.Url) + "\">Click to Open</a></div>";
        }
        // The classic appends its computed duration suffix to every
        // time line — the Terms lines gain their "(2 yrs)" totals here.
        return "<div class=\"resume-position-time\">" + EscapeHtml(CleanText(FormatTime(line, Options), Options)) + DurationSuffix(line) + "</div>";
      }).join("");
    return BuildItem(
      EscapeHtml(CleanText(course.Title, Options)),
      EscapeHtml(CleanText(course.Org || "", Options)),
      lines,
    );
  }).join("");
}

// Build the featured publications section — the top five by citation count
// from the live scholar cache, falling back to year recency (the exact
// ranking rule the classic view's carousel uses), with the classic's
// intro line, rank markers, and citation counts.
function BuildFeaturedPublications(Options) {
  // The classic's section intro line.
  const intro = "<p>A curated selection of high-impact papers, ranked by citation count (data via Semantic Scholar).</p>";
  // Read the session-cached citation counts, when present.
  let citedByTitle = null;
  try {
    const cached = JSON.parse(window.sessionStorage.getItem("cv-scholar-api") || "null");
    if (cached && cached.Data && cached.Data.WorksInventory) {
      citedByTitle = cached.Data.WorksInventory.CitedByTitle || null;
    }
  } catch {
    citedByTitle = null;
  }
  // Rank every publication by citations, then by year.
  const scored = [...Papers, ...ConferencePapers].map((entry) => {
    // Normalize the title the same way the scholar cache keys do.
    const key = String(entry.Title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const citations = citedByTitle ? (citedByTitle[key] || 0) : 0;
    return { Entry: entry, Citations: citations, Year: YearOf(entry) };
  });
  scored.sort((a, b) => (b.Citations !== a.Citations ? b.Citations - a.Citations : b.Year - a.Year));
  // Render the top five like the classic's featured carousel: rank
  // badges for the first three, the venue — year — citations line (the
  // count always shows, zero included), and the DOI link line.
  const items = scored.slice(0, 5).map((row, index) => {
    // The classic's rank marker (#N) only for the medal positions.
    const rank = index < 3 ? " (#" + (index + 1) + ")" : "";
    // The DOI link line — the classic prints the full href as the text.
    const doi = DoiOf(row.Entry);
    const doiLine = doi && !Options.RemoveDois && Options.DoiStyle !== "hide"
      ? "<div class=\"doi-link\">DOI: <a href=\"https://doi.org/" + EscapeHtml(doi) + "\">https://doi.org/" + EscapeHtml(doi) + "</a></div>"
      : "";
    return BuildItem(
      EscapeHtml(CleanText(row.Entry.Title, Options)) + rank,
      MaybeTopTier(row.Entry.Venue, Options) +
        " \u2014 " + row.Year + " \u2014 " + row.Citations + " citations",
      doiLine,
    );
  }).join("");
  return intro + items;
}

// Build the activities and volunteering section from the shared data.
function BuildVolunteering(Options) {
  // Map each volunteering role to a timeline item.
  return Volunteering.map((role) => {
    // The role's badges (term, constituency) render like the classic's
    // inline badge chips — flattened to a single meta line in the export.
    const badgeText = (role.Badges || []).filter(Boolean).join(" ");
    const badgeLine = badgeText
      ? "<div class=\"resume-position-time\">" + EscapeHtml(CleanText(badgeText, Options)) + "</div>"
      : "";
    // The description carries placeholder junk in some entries.
    const description = CleanJunk(role.Description);
    return BuildItem(
      EscapeHtml(CleanText(role.Title, Options)),
      EscapeHtml(CleanText(role.Org || "", Options)),
      badgeLine +
        (description ? "<div class=\"resume-timeline-item-desc\"><p>" + EscapeHtml(LatinOnly(CleanText(description, Options), Options)) + "</p></div>" : "") +
        BuildLinksRow(role.Links, Options),
    );
  }).join("");
}

// Build the scholarly service (peer reviews) section from the shared data.
function BuildScholarlyService(Options) {
  // The stats headline as a single paragraph.
  const stats = (ScholarService.Stats || []).map((stat) => stat.Value + " " + stat.Label).join(" \u00b7 ");
  const statsLine = Options.HideStats ? "" : "<p><strong>" + EscapeHtml(stats) + "</strong></p>";
  // The editorial appointments as timeline items (the classic renders the
  // time with the location badge and the certificate link line).
  const roles = (ScholarService.EditorialRoles || []).map((role) => {
    const links = (role.Links || []).map((link) => {
      const label = String(link.Label || "").replace(/:\s*$/, "");
      const display = /open or download/i.test(String(link.DisplayText || "")) ? "Open or Download" : (link.DisplayText || link.Label || "Open");
      return "<div class=\"resume-position-time\">" + EscapeHtml(CleanText(label, Options)) +
        ": <a href=\"" + EscapeHtml(link.Url) + "\">" + EscapeHtml(CleanText(display, Options)) + "</a></div>";
    }).join("");
    const meta = FormatTime(role.Time || "", Options) + (role.Location ? " | " + EscapeHtml(CleanText(role.Location, Options)) : "");
    return BuildItem(
      EscapeHtml(CleanText(role.Title, Options)),
      EscapeHtml(CleanText(role.Org || "", Options)),
      "<div class=\"resume-position-time\">" + meta + "</div>" +
        (role.Description ? "<div class=\"resume-timeline-item-desc\"><p>" + EscapeHtml(DecodeDataEntities(LatinOnly(CleanText(role.Description, Options), Options))) + "</p></div>" : "") +
        links,
    );
  }).join("");
  // The journals served exactly like the classic's peer-review list: every
  // journal renders with its publisher tag and its "Journal" homepage
  // link (whose aria-label resolves the URL-directory label).
  const journals = (ScholarService.JournalsServed || []).map((journal) =>
    "<li>" + EscapeHtml(CleanText(journal.Name, Options)) +
      (journal.Publisher ? " (" + EscapeHtml(CleanText(journal.Publisher, Options)) + ")" : "") +
      " \u2014 " +
      (journal.Url ? "<a href=\"" + EscapeHtml(journal.Url) + "\" aria-label=\"Visit " + EscapeHtml(CleanText(journal.Name, Options)) + "\">Journal</a>" : "") +
      "</li>").join("");
  const journalsLine = journals ? "<h3>Peer Review Activities (Just a Selection of Journals)</h3><ul>" + journals + "</ul>" : "";
  // The classic's closing verification line with its ORCID / Web of
  // Science profile links.
  const verification = ScholarService.Verification
    ? "<p class=\"page-footnote\">" + EscapeHtml(CleanText(ScholarService.Verification.Text, Options)) + " " +
      (ScholarService.Verification.Links || []).map((link) =>
        "<a href=\"" + EscapeHtml(link.Url) + "\">" + EscapeHtml(CleanText(link.Label, Options)) + "</a>").join(" ") + "</p>"
    : "";
  // The classic prints the "Editorial Appointments" heading above the
  // role cards, then the journals list, then the verification note.
  return statsLine + (roles ? "<h3>Editorial Appointments</h3>" : "") + roles + journalsLine + verification;
}

// Build the educational content (YouTube courses) section from the shared data.
function BuildEducationalContent(Options) {
  // The stats headline as a single paragraph.
  const stats = (EducationalContent.Stats || [])
    .filter((stat) => stat.Label)
    .map((stat) => stat.Value + " " + stat.Label)
    .join(" \u00b7 ");
  const statsLine = Options.HideStats ? "" : (stats ? "<p><strong>" + EscapeHtml(stats) + "</strong></p>" : "");
  // Every course series as a timeline item.
  const courses = (EducationalContent.Courses || []).map((course) => {
    // The language, term, and level compose the meta line.
    const meta = [course.Language, course.Term, course.Level].filter(Boolean).join(" \u00b7 ");
    return BuildItem(
      EscapeHtml(CleanText(course.Title, Options)),
      EscapeHtml(CleanText(meta, Options)),
      (course.Description ? "<div class=\"resume-timeline-item-desc\"><p>" + EscapeHtml(DecodeDataEntities(LatinOnly(CleanText(course.Description, Options), Options))) + "</p></div>" : "") +
        BuildLinksRow(course.Links, Options),
    );
  }).join("");
  return statsLine + courses;
}

// Build the work experience section from the shared data (with the
// classic's duration suffixes on the time ranges).
function BuildWorkExperience(Options) {
  // Map each instructor role to a timeline item.
  return InstructorRoles.map((role) => {
    // The role's extra detail lines (dates and cohorts).
    const details = (role.Details || []).filter((line) => line && line !== role.Time).map((line) => BuildBullet(line, Options)).join("");
    // Formalized range plus the classic's duration suffix.
    const time = FormatTime(role.Time || "", Options) + DurationSuffix(role.Time || "");
    // The classic renders each role's technology list as tag chips that
    // flatten to an inline "Technologies: …" line in the Word output.
    const techLine = (role.TechTags || []).length
      ? "<div class=\"resume-position-time\"><strong>Technologies:</strong> " + EscapeHtml(role.TechTags.join(" ")) + "</div>"
      : "";
    return BuildItem(
      EscapeHtml(CleanText(role.Title, Options)),
      EscapeHtml(CleanText(role.Org || "", Options)),
      "<div class=\"resume-position-time\">" + EscapeHtml(time) + "</div>" +
        techLine +
        (role.Description ? "<div class=\"resume-timeline-item-desc\"><p>" + EscapeHtml(DecodeDataEntities(LatinOnly(CleanText(role.Description, Options), Options))) + "</p></div>" : "") +
        (details ? "<div class=\"resume-timeline-item-desc\"><ul>" + details + "</ul></div>" : ""),
    );
  }).join("");
}

// Build the applications section from the shared data.
function BuildApplications(Options) {
  // Map each application to a timeline item.
  return Applications.map((app) => BuildItem(
    EscapeHtml(CleanText(app.Title, Options)),
    EscapeHtml(LatinOnly(CleanText(app.Time || "", Options), Options)),
    BuildLinksRow(app.Links, Options),
  )).join("");
}

// Build the freelance stats section from the shared data.
function BuildFreelance(Options) {
  // Render each year as its own item with its detail lines (mirroring
  // the classic's per-year blocks: the year as the title and the
  // task-count and success-rate sentences as the body lines).
  const items = Freelance.map((row) => {
    // The year's detail lines from the shared data.
    const lines = (row.Lines || []).filter(Boolean).map((line) => BuildBullet(line, Options)).join("");
    return BuildItem(
      EscapeHtml(CleanText(row.Year, Options)),
      "",
      (lines ? "<div class=\"resume-timeline-item-desc\"><ul>" + lines + "</ul></div>" : ""),
    );
  }).join("");
  return items;
}

// Build the judgment section from the shared data.
function BuildJudgments(Options) {
  // Map each judging role to a timeline item (the classic prints explicit
  // "Date:" and "Location:" lines).
  return Judgments.map((judgment) => BuildItem(
    EscapeHtml(CleanText(judgment.Title, Options)),
    "",
    "<div class=\"resume-position-time\">Date: " + EscapeHtml(FormatTime(judgment.Date || "", Options)) + "</div>" +
      (judgment.Location ? "<div class=\"resume-position-time\">Location: " + EscapeHtml(CleanText(judgment.Location, Options)) + "</div>" : ""),
  )).join("");
}

// Build the competitions section from the shared data.
function BuildCompetitions(Options) {
  // Map each competition entry to a timeline item.
  return Competitions.map((competition) => BuildItem(
    EscapeHtml(CleanText(competition.Name, Options)),
    "",
    "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(competition.Date || "", Options)) + "</div>",
  )).join("");
}

// Build a multi-paragraph text block (Biography, Long Biography): the
// shared data layer joins the JSON paragraph arrays into one text block
// with real double newlines — split it back into one <p> per paragraph,
// exactly like the classic view's rendered markup.
function BuildTextParagraphs(Text, Options) {
  return String(Text || "")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => "<p>" + EscapeHtml(LatinOnly(CleanText(part, Options), Options)) + "</p>")
    .join("");
}

// Build one section's body by key.
function BuildSectionBody(Key, Options) {
  // Switch over the section keys, returning the body HTML.
  switch (Key) {
    case "ProfessionalSummary": {
      // The summary as bullets or a paragraph.
      if (Options.SummaryBullets) {
        return "<ul>" + CleanText(Profile.Summary, Options).split(/(?<=\.)\s+/).map((sentence) => BuildBullet(sentence, Options)).join("") + "</ul>";
      }
      return "<p>" + EscapeHtml(LatinOnly(CleanText(Profile.Summary, Options), Options)) + "</p>";
    }
    case "Biography":
      return BuildTextParagraphs(Profile.Biography || "", Options);
    case "LongBiography":
      return BuildTextParagraphs(Profile.LongBiography || "", Options);
    case "Experience":
      return BuildExperience(Options);
    case "ScientificInterests":
      return BuildSciInterests(Options);
    case "Education":
      return BuildEducation(Options);
    case "Languages":
      return BuildLanguages(Options);
    case "Patents":
      return BuildPatents(Options);
    case "AuthoredBooks":
      return BuildBooks(Options);
    case "GraduateMentorship":
      return BuildMentorships(Options);
    case "Communities":
      return BuildCommunities(Options);
    case "OfficialScientificAwards":
      return BuildAwards(Options);
    case "ScholarRankings":
      return BuildRankings(Options);
    case "ScientificAcademiesWorkshops":
      return BuildAcademies(Options);
    case "ConferencesTalks":
      return BuildTalks(Options);
    case "TeachingExperience":
      return BuildTeaching(Options);
    case "CodesDatasets":
      return BuildProjects(Options);
    case "FeaturedPublications":
      return BuildFeaturedPublications(Options);
    case "PublishedPapers":
      return BuildPublications(Papers, Options);
    case "PublishedConferences":
      return BuildPublications(ConferencePapers, Options);
    case "SkillsTools":
      return BuildSkills(Options);
    case "PublishedBookChapters":
      return BuildPublications(BookChapters, Options);
    case "ActivitiesVolunteering":
      return BuildVolunteering(Options);
    case "RecentCertifications":
      return BuildCertifications(Certifications, Options);
    case "CareerCertificationsExaminations":
      return BuildCertifications(CareerCertifications, Options);
    case "PeerReviews":
      return BuildScholarlyService(Options);
    case "YouTubeCourses":
      return BuildEducationalContent(Options);
    case "WorkExperience":
      return BuildWorkExperience(Options);
    case "DesktopWebMobileApplications":
      return BuildApplications(Options);
    case "Freelance":
      return BuildFreelance(Options);
    case "Judgment":
      return BuildJudgments(Options);
    case "Competitions":
      return BuildCompetitions(Options);
    default:
      return "";
  }
}

// ---------------------------------------------------------------------------
// The complete document builder (HTML shared by the .docx and the preview).
// ---------------------------------------------------------------------------

// Build the complete Word HTML document for the given options.
export function BuildWordHtml(Options, ForPreview = false) {
  // Resolve the merged options.
  const options = {
    ...DefaultWordOptions,
    ...Options,
    Sections: { ...DefaultWordOptions.Sections, ...(Options.Sections || {}) },
  };
  const enabled = (key) => options.Sections[key] === true;
  // The roman numerals for optional section numbering.
  const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  // Build the header block.
  // The contact paragraph mirrors the classic's rebuilt header row: every
  // contact entry becomes "Email: <a>…</a> | Phone: <a>…</a> | <text>"
  // joined with the classic's separator.
  const contactSeparator = options.ContactLayout === "stacked" ? "<br>" : " | ";
  const contactAlignment = options.ContactLayout === "stacked" ? "left" : "center";
  const contactParts = (Profile.Contact || []).map((item) => {
    const text = String(item.Text || "").trim();
    const url = String(item.Url || "");
    // The classic's contact rebuild skips the pronouns line entirely.
    if (/pronouns/i.test(text)) {
      return "";
    }
    // Emails render as "Email: <a>address</a>".
    if (url.startsWith("mailto:")) {
      const address = url.replace("mailto:", "");
      return "Email: <a href=\"" + EscapeHtml(url) + "\">" + EscapeHtml(address) + "</a>";
    }
    // Phones render as "Phone: <a>number</a>".
    if (url.startsWith("tel:")) {
      return "Phone: <a href=\"" + EscapeHtml(url) + "\">" + EscapeHtml(text) + "</a>";
    }
    // The scholar metrics line keeps its own anchor text.
    if (url.startsWith("http")) {
      return "<a href=\"" + EscapeHtml(url) + "\">" + EscapeHtml(text) + "</a>";
    }
    // Plain demographic lines (DOB, military status, religion).
    return EscapeHtml(text);
  }).filter(Boolean);
  // The profiles line mirrors the classic's secondary-info paragraph.
  const profileLinks = options.ExcludeSocials ? [] : (Profile.Socials || []).map((social) =>
    "<a href=\"" + EscapeHtml(social.Url) + "\">" + EscapeHtml(social.Label) + "</a>");
  const profilesParagraph = profileLinks.length
    ? "<p style=\"margin:0 0 8pt 0; line-height:1.5; text-align:center;\"><strong>Profiles: </strong>" + profileLinks.join(" | ") + "</p>"
    : "";
  // The prepared-for dedication line mirrors the classic export: a
  // bold, accent-colored, centered paragraph printed above the name.
  // Grayscale and high-contrast modes force plain black, like the classic.
  const preparedAccent = (options.Grayscale || options.HighContrast) ? "#000000" : (options.Color || "#000000");
  const preparedForHtml = options.PreparedFor
    ? "<p style=\"text-align:center;font-weight:bold;font-size:12pt;color:"
      + EscapeHtml(preparedAccent) + ";margin-bottom:10pt\">Prepared for: "
      + EscapeHtml(options.PreparedFor) + "</p>"
    : "";
  // The accent bar: the classic prints a full-width colored bar at the very
  // top of the document (before the prepared-for line and the name).
  const accentBarHtml = "<div style=\"height:12pt; background-color:" + EscapeHtml(options.Color || "#000000") + "; width:100%; margin:0 0 20pt 0;\"></div>";
  const header =
    accentBarHtml +
    preparedForHtml +
    "<h1>" + EscapeHtml(Profile.Name) + "</h1>" +
    (options.TargetPosition ? "<p style=\"text-align:center\"><strong>" + EscapeHtml(options.TargetPosition) + "</strong></p>" : "") +
    "<p style=\"text-align:center\">" + EscapeHtml(Profile.Headline) + "</p>" +
    "<p style=\"text-align:center\">" + EscapeHtml(Profile.SecondaryHeadline) + "</p>" +
    (Profile.TagsLine ? "<p style=\"text-align:center\">" + EscapeHtml(Profile.TagsLine) + "</p>" : "") +
    (contactParts.length ? "<p style=\"margin:0 0 8pt 0; line-height:1.5; text-align:" + contactAlignment + ";\" class=\"resume-position-time\">" + contactParts.join(contactSeparator) + "</p>" : "") +
    profilesParagraph +
    (options.IncludePhoto
      ? "<p style=\"text-align:center\"><img alt=\"\" src=\"" + ((options.Images && options.Images.Photo) || "avatar.jpg") + "\" style=\"width:96px;height:96px\"></p>"
      : "");
  // Build the enabled sections in the classic's order.
  let sectionIndex = 0;
  const sections = [];
  for (const section of WordSectionCatalog) {
    // Skip sections the user turned off.
    if (!enabled(section.Key)) {
      continue;
    }
    const body = BuildSectionBody(section.Key, options);
    // Skip empty sections when RemoveEmpty is set.
    if (options.RemoveEmpty && !body) {
      continue;
    }
    // Prefix the roman numeral when section numbering is on. The heading
    // text is the classic document's printed heading (ExportName).
    const numeral = options.SectionNumbers ? roman[sectionIndex] + ". " : "";
    sections.push({ Id: "sec-" + section.Key, Title: numeral + (section.ExportName || section.Name), Body: body });
    sectionIndex += 1;
  }
  const sectionHtml = sections.map((section) =>
    "<h2 class=\"resume-section-title\" id=\"" + section.Id + "\">" + EscapeHtml(section.Title) + "</h2>" + section.Body).join("");
  // Build the optional table of contents with internal links. The TOC
  // ends with Word's native page-break element (a <br clear=all> carrying
  // the mso line-break + page-break-before styles) so the CV body starts
  // on a fresh page — the same break the classic view inserts after its
  // TOC list.
  const wordPageBreak = "<br clear=\"all\" style=\"mso-special-character:line-break;page-break-before:always\">";
  const tocHtml = options.Toc && sections.length
    ? "<h2 class=\"resume-section-title\" id=\"toc\">Table of Contents</h2>" +
      sections.map((section) => "<p class=\"toc-line\"><a href=\"#" + section.Id + "\">" + EscapeHtml(section.Title) + "</a></p>").join("") +
      wordPageBreak
    : "";
  // Build the optional career snapshot table.
  let snapshotHtml = "";
  if (options.CareerSnapshot) {
    // The flattened variant preferred by ATS parsers.
    if (options.FlattenSnapshot) {
      snapshotHtml = "<p>Snapshot: " + (Profile.Experience || []).length + " roles; " +
        (Papers.length + ConferencePapers.length + BookChapters.length) + " publications; " +
        ScholarStats.Citations + " citations; h-index " + ScholarStats.HIndex + ".</p>";
    } else {
      snapshotHtml = "<table><thead><tr><th>Metric</th><th>Value</th></tr></thead><tbody>" +
        "<tr><td>Roles</td><td>" + (Profile.Experience || []).length + "</td></tr>" +
        "<tr><td>Publications</td><td>" + (Papers.length + ConferencePapers.length + BookChapters.length) + "</td></tr>" +
        "<tr><td>Citations</td><td>" + ScholarStats.Citations + "</td></tr>" +
        "<tr><td>H-Index</td><td>" + ScholarStats.HIndex + "</td></tr>" +
        "</tbody></table>";
    }
  }
  // Build the optional URL directory appendix — every unique http(s) link
  // in the document, exactly like the classic's print-friendly directory:
  // the classic's ExtractLinkLabel resolves each anchor by priority —
  // its title attribute (the citation badges become "0 citations
  // (Semantic Scholar)"), its aria-label, then the visible text, with
  // generic texts ("Repository", "Open", bare URLs…) resolved to the
  // owning item's heading, so the directory reads with the item titles.
  let directoryHtml = "";
  if (options.UrlDirectory) {
    // The classic's generic link texts that resolve to the parent item.
    const genericTexts = ["click to open", "open", "playlist", "learn more", "review portal", "read more", "journal", "repository", "code", "docs", "open or download", "more information (click to open)", "more information", ""];
    // Walk the composed content sequentially, tracking the current
    // item's title (the last resume-position-title before each link).
    const content = header + tocHtml + snapshotHtml + sectionHtml;
    const seen = new Set();
    const directory = [];
    let currentTitle = Profile.Name;
    const tokenRe = /<div class="resume-position-title">([\s\S]*?)<\/div>|<a([^>]*)href="(https?:[^"\\]+)"([^>]*)>([\s\S]*?)<\/a>/g;
    for (const match of content.matchAll(tokenRe)) {
      if (match[1] !== undefined) {
        // A new item heading becomes the fallback label context.
        currentTitle = match[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
        continue;
      }
      const before = match[2] || "";
      const url = match[3];
      const after = match[4] || "";
      const text = match[5].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      if (seen.has(url)) {
        continue;
      }
      seen.add(url);
      if (options.ExcludeExternal && /github\.com|youtube\.com|youtu\.be/i.test(url)) {
        continue;
      }
      // The classic's label priority: the anchor's title attribute (the
      // citation badges' "N citations (Semantic Scholar)"), then its
      // aria-label (action verbs stripped), then non-generic text, else
      // the owning item's heading, else the hostname.
      const attrs = before + " " + after;
      const titleAttr = (attrs.match(/title="([^"]*)"/) || [])[1];
      const ariaLabel = (attrs.match(/aria-label="([^"]*)"/) || [])[1];
      const lower = text.toLowerCase();
      const isGeneric = !text || genericTexts.includes(lower) || /^(https?:|doi\.org|link\.springer)/i.test(text);
      let label;
      if (titleAttr && !genericTexts.includes(String(titleAttr).toLowerCase())) {
        label = titleAttr;
      } else if (ariaLabel && !genericTexts.includes(String(ariaLabel).toLowerCase())) {
        label = String(ariaLabel).replace(/^(visit|view|watch|access|open|download)\s+/i, "").trim();
      } else if (!isGeneric) {
        label = text;
      } else {
        label = currentTitle || HostnameOf(url);
      }
      directory.push({ Label: label || url, Url: url });
    }
    if (directory.length) {
      // The directory block: a bordered div with an h3 title, not a
      // document section. The page break is Word's native break element —
      // a <br clear=all style='mso-special-character:line-break;
      // page-break-before:always'> — and NOT an inline page-break-before
      // on the wrapper div: Word's HTML engine applies a container div's
      // page-break-before to every child block, which put every directory
      // item on its own page.
      const accent = options.Grayscale || options.HighContrast ? "#000000" : (options.Color || "#000000");
      // The labels and URLs are extracted from the composed document HTML,
      // so they already carry their escaping — re-escaping them would turn
      // every & into a literal "&amp;" in the document.
      directoryHtml = "<br clear=\"all\" style=\"mso-special-character:line-break;page-break-before:always\">" +
        "<div style=\"margin-top:30pt;border-top:2px solid " + EscapeHtml(accent) + ";padding-top:15pt;font-size:9pt;text-align:left\">" +
        "<h3 style=\"font-size:12pt;color:" + EscapeHtml(accent) + "\">URL Directory (For Printed Copies)</h3>" +
        "<ul style=\"margin:0;padding-left:20pt\">" +
        directory.map((item) => "<li style=\"margin-bottom:4pt;text-align:left\"><strong>" + CleanText(item.Label, options) + ": </strong> <span style=\"color:#555555;word-break:break-all\">" + CleanText(item.Url, options) + "</span></li>").join("") +
        "</ul></div>";
    }
  }
  // Build the optional acronym glossary appendix.
  let glossaryHtml = "";
  if (options.AcronymGlossary) {
    // Mine the acronyms from the summary and skills text.
    const corpus = Profile.Summary + " " + Skills.map((category) => category.Items.join(" ")).join(" ");
    const seen = new Map();
    for (const match of corpus.matchAll(/\b([A-Z]{2,6})\b/g)) {
      seen.set(match[1], true);
    }
    const acronyms = Array.from(seen.keys()).sort();
    if (acronyms.length) {
      glossaryHtml = "<h2 class=\"resume-section-title\" id=\"glossary\">Acronym Glossary</h2><p>" + acronyms.map(EscapeHtml).join(" \u2022 ") + "</p>";
    }
  }
  // Build the optional hidden ATS keyword line from the job description.
  let atsHtml = "";
  if (options.AtsInject && options.JobDescription) {
    // Extract the distinctive words from the pasted job description.
    const words = Array.from(new Set((options.JobDescription.toLowerCase().match(/[a-z][a-z+#.]{2,}/g) || [])))
      .filter((word) => !["the", "and", "for", "with", "you", "your", "our", "will", "are", "have", "has"].includes(word));
    atsHtml = "<p style=\"font-size:1pt;color:#ffffff;\">" + EscapeHtml(words.join(" ")) + "</p>";
  }
  // Build the closing block.
  // The closing block: the classic's centered, bordered footer with the
  // exact reference wording, the live-CV link, and the edited-on date.
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const cvUrl = "https://hossambalaha.github.io/";
  let footerContent = "";
  if (options.Closing) {
    footerContent += "<p style=\"margin:0 0 10pt 0;\"><em>References and full academic portfolio available upon request.</em></p>";
  }
  if (options.NameFooter) {
    footerContent += "<p style=\"margin:0 0 10pt 0;\"><strong>" + EscapeHtml(Profile.Name) + "</strong></p>";
  }
  if (options.FooterVersion) {
    footerContent += "<p style=\"margin:0 0 10pt 0;\">Version: " + EscapeHtml(options.FooterVersion) + "</p>";
  }
  footerContent += "<p style=\"margin:0 0 15pt 0;\"><strong>Live CV: </strong> <a href=\"" + cvUrl + "\" style=\"color:#000000; text-decoration:underline;\">" + cvUrl + "</a></p>";
  if (options.QrCode) {
    footerContent += options.QrDataUri
      ? "<p style=\"text-align:center; margin:15pt auto;\"><img src=\"" + options.QrDataUri + "\" style=\"width:120px; height:120px; border:1px solid #cccccc;\" alt=\"Live CV QR Code\" /></p>"
      : "<p style=\"text-align:center; margin:15pt auto;\"><img src=\"https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=" + encodeURIComponent(cvUrl) + "\" style=\"width:120px; height:120px; border:1px solid #cccccc;\" alt=\"Live CV QR Code\" /></p>";
  }
  if (options.Closing) {
    footerContent += "<p style=\"margin:15pt 0 0 0; font-size:8pt; color:#888888;\">Edited on " + dateStr + "</p>";
  }
  if (options.DocumentControl) {
    footerContent += "<p style=\"margin:5pt 0 0 0; font-size:8pt; color:#888888;\">Document generated on " + dateStr + " | Format: DOCX | Source: " + cvUrl + "</p>";
  }
  const needsFooter = options.Closing || options.QrCode || options.NameFooter || options.DocumentControl || options.FooterVersion;
  const closingHtml = needsFooter
    ? "<div style=\"text-align:center; margin-top:40pt; padding-top:15pt; border-top:1pt solid #cccccc; font-size:10pt; color:#555555;\">" + footerContent + "</div>"
    : "";
  const confidentialityHtml = options.ConfidentialityNotice
    ? "<p style=\"font-size:8pt; color:#888888; text-align:center; margin-top:8pt;\">This document is confidential and intended solely for the named recipient. Redistribution without written consent is prohibited.</p>"
    : "";
  // Build the watermark VML (ported from the classic).
  let watermarkVml = "";
  if (options.Watermark !== "none") {
    watermarkVml = "<v:shape id=\"Watermark\" type=\"#x0000_t136\" style=\"position:absolute;left:0;top:0;width:650pt;height:150pt;rotation:315;z-index:-251658752;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin\" fillcolor=\"#C0C0C0\" stroked=\"f\" o:allowincell=\"f\"><v:fill opacity=\".15\"/><v:textbox style=\"mso-fit-shape-to-text:t\" inset=\"0,0,0,0\"><w:txbxContent><p class=\"MsoNormal\" align=\"center\"><span style=\"font-size:88pt;font-family:Calibri,sans-serif;color:#C0C0C0;font-weight:bold;\">" + options.Watermark.toUpperCase() + "</span></p></w:txbxContent></v:textbox></v:shape>";
  }
  // Compose the final HTML document. The block order mirrors the classic's
  // pipeline exactly: content sections first, then the bordered closing
  // footer (with the live-CV link the directory also lists), then the
  // confidentiality notice, and the URL directory last on its own page.
  const pageContent = header + tocHtml + snapshotHtml + sectionHtml + glossaryHtml + atsHtml + closingHtml + confidentialityHtml + directoryHtml;
  if (ForPreview) {
    // The classic's preview shell: page metrics from the same options.
    const paperSize = options.Paper || "8.5in 11.0in";
    const marginPt = ConvertMarginToPoints(options.Margin || "0.75in");
    const pageSize = String(paperSize).trim().split(/\s+/);
    return "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Live Preview</title><style>" +
      "html { background: #f3f2f1; overscroll-behavior: none; } " +
      "body { margin: 0; padding: 16px; background: #f3f2f1; overscroll-behavior: none; } " +
      ".WordPage { width: " + pageSize[0] + "; min-height: " + (pageSize[1] || pageSize[0]) + "; padding: " + marginPt + "; background: #ffffff; box-shadow: 0 0 10px rgba(0,0,0,0.15); margin: 0 auto 16px; box-sizing: border-box; } " +
      GetWordFriendlyStyles(options) + "</style></head><body><div class=\"WordPage\">" +
      watermarkVml + pageContent + "</div></body></html>";
  }
  return "<!DOCTYPE html>" +
    "<html lang=\"" + options.DocumentLanguage + "\" xmlns:o=\"urn:schemas-microsoft-com:office:office\" xmlns:w=\"urn:schemas-microsoft-com:office:word\" xmlns:v=\"urn:schemas-microsoft-com:vml\" xmlns=\"https://www.w3.org/TR/REC-html40\">" +
    "<head><meta charset=\"utf-8\"><title>Hossam_Magdy_Balaha_CV</title>" +
    "<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->" +
    "<style>v:* {behavior:url(#default#VML);} " + GetWordFriendlyStyles(options) + "</style></head>" +
    "<body>" + watermarkVml + "<div class=\"WordSection1\">" +
    pageContent +
    "</div></body></html>";
}

// ---------------------------------------------------------------------------
// The ATS score checker: lint the generated Word HTML against the rules
// applicant tracking systems are commonly credited with, and score it.
// ---------------------------------------------------------------------------

// Score the built document HTML. Returns { Score, Grade, Items } where each
// item is { Label, Status ("pass"|"warn"|"fail"), Tip, Weight }.
export function ScoreAts(Html, Options, T) {
  // T translates the report labels and tips (the identity fallback
  // keeps standalone use readable).
  const t = typeof T === "function" ? T : ((text) => text);
  const options = { ...DefaultWordOptions, ...Options };
  const text = String(Html || "")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
  const flat = text.replace(/\s+/g, " ").trim();
  const items = [];
  const add = (Label, Status, Tip, Weight) => items.push({ Label: t(Label), Status, Tip, Weight });

  // 1. Contact details an ATS can parse: an email (and/or a site).
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(flat);
  add("Contact details (email)", hasEmail ? "pass" : "fail",
      hasEmail ? t("An email address is present and machine-readable.")
               : t("No plain-text email found — ATS parsers often key on it."), 15);

  // 2. Standard section headings: an ATS maps content by known headings.
  const headings = Array.from(String(Html || "").matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g))
    .map((match) => match[1].replace(/<[^>]+>/g, "").toLowerCase());
  const known = ["experience", "education", "skills", "publications", "awards", "certifications", "summary"];
  const matchedSections = known.filter((word) => headings.some((heading) => heading.includes(word)));
  add("Standard section headings", matchedSections.length >= 3 ? "pass" : matchedSections.length > 0 ? "warn" : "fail",
      matchedSections.length + t(" of ") + known.length + t(" standard headings detected (") +
      (matchedSections.slice(0, 4).join(", ") || t("none")) + t(")."), 15);

  // 3. Dates in a parseable form (four-digit years).
  const years = (flat.match(/\b(19|20)\d{2}\b/g) || []).length;
  add("Dated entries", years >= 8 ? "pass" : years >= 3 ? "warn" : "fail",
      years + t(" four-digit years found — ATS timeline parsing keys on them."), 10);

  // 4. Table usage: tables are a known friction point for parsers; the
  //    career snapshot is the only table in the document.
  const tables = (String(Html || "").match(/<table/g) || []).length;
  add("Low table usage", tables === 0 ? "pass" : tables <= 1 ? "warn" : "fail",
      tables === 0 ? t("No tables — everything reads as linear text.")
                   : tables + t(" table(s) present (the career snapshot); some parsers skip table cells."), 10);

  // 5. Text volume: a real CV body, not a stub.
  const words = flat.split(" ").filter((word) => word.length > 1).length;
  add("Meaningful text volume", words > 1200 ? "pass" : words > 400 ? "warn" : "fail",
      words + t(" words of body text — thin documents starve."), 10);

  // 6. Images do not carry content (photos/glyphs are dropped by most parsers).
  const imageCount = (String(Html || "").match(/<img/g) || []).length;
  add("Content is text-first", imageCount === 0 ? "pass" : "warn",
      imageCount === 0 ? t("No images — all information is plain text.")
        : imageCount + t(" decorative image(s) — most parsers index text only."), 8);

  // 7. URL directory: every linked resource discoverable.
  const linkCount = (String(Html || "").match(/<a\s/g) || []).length;
  add("Linked resources", linkCount >= 12 ? "pass" : "warn",
      linkCount + t(" links present; ATS resumes sometimes keep the URL list."), 8);

  // 8. Section numbering/TOC: structure aids both parsers and humans.
  const structureScore = (options.Toc ? 1 : 0) + (options.SectionNumbers ? 1 : 0);
  add("Document structure (TOC, numbering)", structureScore === 2 ? "pass" : structureScore === 1 ? "warn" : "fail",
      structureScore === 2 ? t("Table of contents and section numbering are on.")
                          : t("A clickable table of contents and roman-numeral numbering help outline-aware parsers."), 8);

  // 9. Target position line: many ATS match the role title to the resume.
  add("Target position line", options.TargetPosition ? "pass" : "warn",
      options.TargetPosition ? t("The target position is stated under the name.")
                             : t("Set a target position — ATS matching weighs the stated role."), 8);

  // 10. Glyph hygiene: exotic symbols that leak into text layers.
  const oddGlyphs = (flat.match(/[\u2600-\u27BF\u{1F300}-\u{1FAFF}]/gu) || []).length;
  add("No decorative symbols in text", oddGlyphs === 0 ? "pass" : "warn",
      oddGlyphs === 0 ? t("No emoji or dingbats detected in the text layer.")
                       : oddGlyphs + t(" decorative symbol(s) detected — some parsers drop them."), 6);

  // Aggregate the weighted score into a 0-100 percentage.
  let score = 0;
  let total = 0;
  for (const item of items) {
    total += item.Weight;
    if (item.Status === "pass") {
      score += item.Weight;
    } else if (item.Status === "warn") {
      score += item.Weight * 0.5;
    }
  }
  const pct = total ? Math.round((score / total) * 100) : 0;
  const grade = pct >= 90 ? "Excellent" : pct >= 80 ? "Strong" : pct >= 65 ? "Good" : pct >= 45 ? "Fair" : "Needs work";
  return { Grade: grade, Items: items, Score: pct };
}

// ---------------------------------------------------------------------------
// The runtime library loader (the classic's vendored pipeline).
// html-docx-js ships ES3 code with `with` statements that bundlers
// cannot parse, so - exactly like the classic view - its vendored file
// is loaded as a global script on demand, with JSZip first (html-docx-js
// builds its .docx containers through the JSZip global).
// ---------------------------------------------------------------------------

// Track the in-flight html-docx-js load so concurrent calls share it.
let HtmlDocxPromise = null;

// Resolve the global htmlDocx factory, loading the vendored scripts.
function LoadHtmlDocx() {
  // Return immediately when the globals are already present.
  if (window.htmlDocx) {
    return Promise.resolve(window.htmlDocx);
  }
  // Load JSZip first, then html-docx-js, exactly once.
  if (!HtmlDocxPromise) {
    const baseUrl = import.meta.env.BASE_URL || "/";
    const loadScript = (src) => new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = baseUrl + src;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(script);
    });
    HtmlDocxPromise = loadScript("vendor/jszip.min.js")
      .then(() => loadScript("vendor/html-docx-js.min.js"))
      .then(() => {
        if (!window.htmlDocx) {
          throw new Error("html-docx-js did not initialize");
        }
        return window.htmlDocx;
      });
    HtmlDocxPromise.catch(() => {
      HtmlDocxPromise = null;
    });
  }
  return HtmlDocxPromise;
}

// ---------------------------------------------------------------------------
// The download entry point (the classic's vendored html-docx-js pipeline).
// ---------------------------------------------------------------------------

// Generate and download the Word document for the given options.
// The export image cache: the profile photo, the WES verification badge,
// and the Student Champion emblem, fetched once as data URIs so the Word
// document embeds real image bytes — exactly like the classic export,
// which serializes the same three images inline as base64.
const ExportImages = { ChampionEmblem: "", Loaded: false, Photo: "", WesBadge: "" };

// Fetch one bundled image file and convert it to a data URI ("" on any
// failure — the export then simply omits the image, never breaks).
async function FetchImageAsDataUri(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return "";
    }
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ""));
      reader.onerror = () => resolve("");
      reader.readAsDataURL(blob);
    });
  } catch {
    return "";
  }
}

// Load the export images once (cached across exports) and hand them to the
// builder through the Options.Images field.
export async function LoadExportImages() {
  if (ExportImages.Loaded) {
    return { ChampionEmblem: ExportImages.ChampionEmblem, Photo: ExportImages.Photo, WesBadge: ExportImages.WesBadge };
  }
  ExportImages.Loaded = true;
  const [photo, wesBadge, championEmblem] = await Promise.all([
    FetchImageAsDataUri("avatar.jpg"),
    FetchImageAsDataUri("assets/images/WES-Badge.png"),
    FetchImageAsDataUri("assets/images/2026 Student Champion Emblem.png"),
  ]);
  ExportImages.Photo = photo;
  ExportImages.WesBadge = wesBadge;
  ExportImages.ChampionEmblem = championEmblem;
  return { ChampionEmblem: championEmblem, Photo: photo, WesBadge: wesBadge };
}

export async function DownloadWordDocument(Options) {
  // Resolve the merged options and embed the export images (the classic
  // embeds the same three pictures inline as base64).
  const options = { ...DefaultWordOptions, ...Options, Images: await LoadExportImages() };
  const fullHtml = BuildWordHtml(options);
  // Load html-docx-js (with JSZip) and convert the HTML into a blob.
  const htmlDocx = await LoadHtmlDocx();
  const blob = htmlDocx.asBlob(fullHtml);
  // Compose the file name with the optional suffix.
  let baseFileName = "Hossam_Magdy_Balaha_CV";
  if (options.FilenameSuffix) {
    baseFileName += "_" + options.FilenameSuffix.replace(/[^a-zA-Z0-9_]/g, "");
  }
  // Save the blob through a temporary anchor download.
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = baseFileName + ".docx";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
