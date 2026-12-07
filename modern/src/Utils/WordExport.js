// Word export engine for the modern CV app — a faithful port of the
// classic view's pipeline. Builds one complete HTML document from the
// shared data files (honoring the full classic option set: typeface,
// size, accent color, paper, margins, heading scale, paragraph spacing,
// DOI display, date format, bullet style, publication range, watermark,
// contact layout, document language, the 55 processing flags, and the
// classic's 32-section catalog), then converts it to a native .docx with
// html-docx-js — the exact library the classic view uses. The same HTML
// feeds the export modal's live preview, so the preview is the document.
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
  ScholarRankings,
  ScholarStats,
  Skills,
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
  { Key: "IsTight", Label: "Ultra-Tight Layout", Tip: "Reduces line spacing and paragraph margins to fit more content onto fewer pages.", Default: false, Pane: "advanced" },
  { Key: "JustifyText", Label: "Justify Text Alignment", Tip: "Aligns text to both left and right margins for a formal look.", Default: false, Pane: "advanced" },
  { Key: "HighContrast", Label: "High Contrast Accessibility", Tip: "Forces black text and maximizes readability.", Default: false, Pane: "advanced" },
  { Key: "RemoveShadows", Label: "Remove Visual Shadows", Tip: "Strips shadows and visual effects for cleaner print output.", Default: true, Pane: "advanced" },
  { Key: "ShowUrls", Label: "Show Hyperlink URLs", Tip: "Appends the raw URL in brackets next to clickable text.", Default: false, Pane: "advanced" },
  { Key: "SmartUrls", Label: "Smart URL Beautifier", Tip: "Strips https:// and www. from link text for a cleaner appearance.", Default: true, Pane: "advanced" },
  { Key: "Grayscale", Label: "Grayscale / Ink-Saver Mode", Tip: "Forces black and white output and removes background colors.", Default: false, Pane: "advanced" },
  { Key: "NoArabic", Label: "Exclude Non-English Text", Tip: "Strips Arabic and other non-Latin characters that may cause parsing issues.", Default: false, Pane: "advanced" },
  { Key: "Altmetric", Label: "Include Altmetric Badges", Tip: "Embeds Altmetric donut badges next to publications with a DOI. Off by default — many papers have no Altmetric score.", Default: false, Pane: "advanced" },
  { Key: "CleanWhitespace", Label: "Normalize Whitespace", Tip: "Removes extra spaces and non-breaking spaces for cleaner output.", Default: true, Pane: "advanced" },
  { Key: "StableTables", Label: "ATS Safe Tables", Tip: "Uses fixed table behavior for more predictable Word rendering.", Default: true, Pane: "advanced" },
  { Key: "CareerSnapshot", Label: "Dynamic Career Snapshot Table", Tip: "Inserts a summary table with experience, publications, and patents.", Default: false, Pane: "advanced" },
  { Key: "UrlDirectory", Label: "Smart Print-Friendly URL Directory", Tip: "Compiles all hyperlinks into a clean appendix at the end.", Default: true, Pane: "advanced" },
  { Key: "AcronymGlossary", Label: "Automated Acronym Glossary", Tip: "Appends a glossary table for technical acronyms.", Default: false, Pane: "advanced" },
  { Key: "AtsInject", Label: "ATS Keyword Injection (Hidden)", Tip: "Embeds hidden keyword text at the bottom.", Default: false, Pane: "advanced" },
  { Key: "RemoveDois", Label: "Remove Publication DOIs (Save Space)", Tip: "Strips DOI links from publication lists.", Default: false, Pane: "advanced" },
  { Key: "ExcludeExternal", Label: "Exclude External Platform Links", Tip: "Strips GitHub and YouTube URLs from the text body.", Default: false, Pane: "advanced" },
  { Key: "ExcludeFreelance", Label: "Exclude Freelance Stats Section", Tip: "Hides the Freelance statistics section.", Default: false, Pane: "advanced" },
  { Key: "YearsOnly", Label: "Years-Only Dates", Tip: "Shows only years in dates to reduce age bias.", Default: false, Pane: "advanced" },
  { Key: "NoUnderlines", Label: "Disable Link Underlines", Tip: "Removes underlines from hyperlinks.", Default: false, Pane: "advanced" },
  { Key: "BwLinks", Label: "Black & White Links (Ink Saver)", Tip: "Forces all hyperlinks to print in solid black.", Default: true, Pane: "advanced" },
  { Key: "MonoBadges", Label: "Monochrome Badges", Tip: "Forces badges and tags into black and gray outline style.", Default: true, Pane: "advanced" },
  { Key: "ConsistentIndent", Label: "Consistent List Indent", Tip: "Applies a uniform indentation level to all lists.", Default: true, Pane: "advanced" },
  { Key: "OrphanControl", Label: "Orphan & Widow Protection", Tip: "Prevents single lines from dangling at page boundaries.", Default: true, Pane: "advanced" },
  { Key: "UppercaseHeadings", Label: "Uppercase Section Headings", Tip: "Transforms section titles to ALL CAPS.", Default: true, Pane: "executive" },
  { Key: "HeadingBorders", Label: "Section Heading Borders", Tip: "Adds a solid underline beneath section headers.", Default: true, Pane: "executive" },
  { Key: "Pagebreaks", Label: "Force Page Breaks", Tip: "Ensures every major section starts on a new page.", Default: false, Pane: "executive" },
  { Key: "Closing", Label: "Standard Closing & Timestamp", Tip: "Adds references note and generation date.", Default: true, Pane: "executive" },
  { Key: "HideStats", Label: "Hide Stats & Metrics Bars", Tip: "Removes visual progress bars and statistical graphics.", Default: true, Pane: "executive" },
  { Key: "IncludePhoto", Label: "Include Profile Photo", Tip: "Retains the headshot. Photos are often discouraged in North American ATS submissions.", Default: false, Pane: "executive" },
  { Key: "BoldActions", Label: "Bold Action Verbs", Tip: "Bolds the first word of every bullet point.", Default: true, Pane: "executive" },
  { Key: "HighlightSkills", Label: "Highlight Hard Skills", Tip: "Bolds critical hard skills in the skills section.", Default: true, Pane: "executive" },
  { Key: "ConfidentialityNotice", Label: "Confidentiality Notice", Tip: "Appends a formal legal confidentiality notice.", Default: false, Pane: "executive" },
  { Key: "QrCode", Label: "Include Live CV QR Code", Tip: "Generates a scannable QR code in the footer.", Default: false, Pane: "executive" },
  { Key: "Toc", Label: "Inject Clickable Table of Contents", Tip: "Creates a table of contents with internal links.", Default: false, Pane: "executive" },
  { Key: "HighlightTopTier", Label: "Highlight Top-Tier Publishers", Tip: "Bolds prestigious publishers such as IEEE and Nature.", Default: true, Pane: "executive" },
  { Key: "HighlightMetrics", Label: "Academic Impact Metrics Highlight", Tip: "Bolds H-Index and citation counts.", Default: true, Pane: "executive" },
  { Key: "ExcludeDob", Label: "Exclude Date of Birth (US/CA)", Tip: "Removes date of birth for anti-discrimination compliance.", Default: true, Pane: "executive" },
  { Key: "ExcludeDemographics", Label: "Exclude Demographics (Bias Prevention)", Tip: "Removes religion, military status, and pronouns.", Default: true, Pane: "executive" },
  { Key: "FlattenSnapshot", Label: "Flatten Snapshot Table (ATS Safe)", Tip: "Converts the snapshot table into a single line of text.", Default: true, Pane: "executive" },
  { Key: "HighlightName", Label: "Highlight Candidate Name in Pubs", Tip: "Bolds your name in publication author lists.", Default: true, Pane: "executive" },
  { Key: "CompactEdu", Label: "Compact Education Details", Tip: "Removes GPA, credit hours, and thesis titles.", Default: false, Pane: "executive" },
  { Key: "ExcludeCoursework", Label: "Exclude Coursework Lists", Tip: "Removes seminar and coursework lists.", Default: false, Pane: "executive" },
  { Key: "SectionNumbers", Label: "Roman Numeral Section Numbering", Tip: "Prepends Roman numerals to section headings.", Default: false, Pane: "executive" },
  { Key: "SummaryBullets", Label: "Executive Summary Bullets", Tip: "Converts the Professional Summary into bullet points.", Default: false, Pane: "executive" },
  { Key: "FontKerning", Label: "Premium Font Kerning & Ligatures", Tip: "Enables superior typographic rendering.", Default: true, Pane: "executive" },
  { Key: "HideMorePhotos", Label: "Exclude More Photos Link", Tip: "Removes the More Photos link under the avatar.", Default: true, Pane: "executive" },
  { Key: "FormalRanges", Label: "Formalize Date Ranges", Tip: "Replaces dashes in date ranges with the word to.", Default: true, Pane: "executive" },
  { Key: "CleanEmpty", Label: "Remove Empty List Items & Badges", Tip: "Removes empty list items and broken badges.", Default: true, Pane: "executive" },
  { Key: "RemoveDesigner", Label: "Remove Designer Credit", Tip: "Removes the designer footer credit.", Default: true, Pane: "executive" },
  { Key: "HighlightFirstAuthor", Label: "Highlight First-Author Pubs", Tip: "Highlights publications where you are first author.", Default: false, Pane: "executive" },
  { Key: "RemoveEmpty", Label: "Remove Empty Sections", Tip: "Hides section headers with no remaining content.", Default: true, Pane: "executive" },
  { Key: "FlattenSkills", Label: "Flatten Skills Grid", Tip: "Converts the skills grid into a comma-separated paragraph.", Default: false, Pane: "executive" },
  { Key: "ExcludeSocials", Label: "Exclude Social Media Links", Tip: "Removes social links from the header.", Default: false, Pane: "executive" },
  { Key: "ExcludeTimeNotes", Label: "Exclude Time Notes", Tip: "Removes parenthetical notes from dates.", Default: true, Pane: "executive" },
  { Key: "ItemDividers", Label: "Executive Item Dividers", Tip: "Adds subtle divider lines between major items.", Default: false, Pane: "executive" },
  { Key: "NameFooter", Label: "Include Name in Footer", Tip: "Adds the candidate name to the footer.", Default: false, Pane: "executive" },
  { Key: "DocumentControl", Label: "Document Control Footer", Tip: "Adds generation metadata to the footer.", Default: false, Pane: "executive" },
  { Key: "ReplacePresent", Label: "Replace Present with Current Date", Tip: "Replaces Present with the current month and year.", Default: false, Pane: "executive" },
  { Key: "StripRedundant", Label: "Strip Redundant Link Texts", Tip: "Removes generic link texts such as Click to Open.", Default: true, Pane: "executive" },
];

// The classic 32-section catalog. Sections without a shared data source
// are marked NoData: they exist only in the classic view's bespoke HTML,
// so the shared-data export emits nothing for them (the modal marks them
// accordingly instead of pretending they export).
export const WordSectionCatalog = [
  { Key: "ProfessionalSummary", Name: "Professional Summary" },
  { Key: "Biography", Name: "Biography" },
  { Key: "LongBiography", Name: "Long Biography" },
  { Key: "Experience", Name: "Experience" },
  { Key: "Education", Name: "Education" },
  { Key: "OfficialScientificAwards", Name: "Honors & Awards" },
  { Key: "AuthoredBooks", Name: "Authored Books" },
  { Key: "ScholarRankings", Name: "Top-1000 Scholar Rankings" },
  { Key: "ConferencesTalks", Name: "Conferences & Talks" },
  { Key: "CodesDatasets", Name: "Projects, Codes & Datasets" },
  { Key: "PublishedPapers", Name: "Published Journal Articles" },
  { Key: "PublishedConferences", Name: "Published Conference Papers" },
  { Key: "PublishedBookChapters", Name: "Published Book Chapters" },
  { Key: "SkillsTools", Name: "Skills & Tools" },
  { Key: "RecentCertifications", Name: "Recent Certifications" },
  { Key: "CareerCertificationsExaminations", Name: "Career Certifications" },
  { Key: "ScientificInterests", Name: "Scientific Interests", NoData: true },
  { Key: "Languages", Name: "Languages", NoData: true },
  { Key: "Patents", Name: "Patents", NoData: true },
  { Key: "GraduateMentorship", Name: "Graduate Mentorship", NoData: true },
  { Key: "Communities", Name: "Communities", NoData: true },
  { Key: "ScientificAcademiesWorkshops", Name: "Scientific Academies & Workshops", NoData: true },
  { Key: "TeachingExperience", Name: "Teaching Experience", NoData: true },
  { Key: "FeaturedPublications", Name: "Featured Publications", NoData: true },
  { Key: "ActivitiesVolunteering", Name: "Activities & Volunteering", NoData: true },
  { Key: "PeerReviews", Name: "Scholarly Service (Peer Reviews)", NoData: true },
  { Key: "YouTubeCourses", Name: "YouTube Courses", NoData: true },
  { Key: "WorkExperience", Name: "Work Experience", NoData: true },
  { Key: "DesktopWebMobileApplications", Name: "Applications", NoData: true },
  { Key: "Freelance", Name: "Freelance Stats", NoData: true },
  { Key: "Judgment", Name: "Judgment", NoData: true },
  { Key: "Competitions", Name: "Competitions", NoData: true },
];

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
  FooterVersion: "",
  JobDescription: "",
  QrDataUri: "",
  Sections: Object.fromEntries(WordSectionCatalog.map((section) => [section.Key, !section.NoData])),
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
  // Drop parenthetical notes when ExcludeTimeNotes is set.
  if (Options.ExcludeTimeNotes) {
    value = value.replace(/\s*\([^)]*\)/g, "");
  }
  // Reduce to years only when YearsOnly is set.
  if (Options.YearsOnly) {
    const years = value.match(/\d{4}/g) || [];
    return years.join(" \u2013 ") || value;
  }
  // Formalize dashes into the word to when FormalRanges is set.
  if (Options.FormalRanges) {
    value = value.replace(/\s*[\u2013\u2014-]\s*/g, " to ");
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
  // The classic timeline structure the ported CSS targets.
  return "<div class=\"resume-timeline-item\"><div class=\"resume-timeline-item-header\">" +
    "<div class=\"resume-position-title\">" + Title + "</div>" +
    (Meta ? "<div class=\"resume-company-name\">" + Meta + "</div>" : "") +
    "</div>" + (BodyHtml || "") + "</div>";
}

// Bold venue names from top-tier publishers when HighlightTopTier is set.
function MaybeTopTier(Venue, Options) {
  // Match the prestigious publishers against the venue text.
  const isTop = /IEEE|Nature|Springer|Elsevier|AAAI|MDPI|Science/i.test(Venue || "");
  if (Options.HighlightTopTier && isTop) {
    return "<strong>" + EscapeHtml(Venue) + "</strong>";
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
  let h1Margin = "0 0 8pt 0";
  let h2Margin = "12pt 0 5pt 0";
  let h2Padding = "2pt";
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
    "@page WordSection1 { size: " + paperSize + "; margin: " + marginPt + "; } " +
    "div.WordSection1 { page: WordSection1; margin: 0; padding: 0; } " +
    "html, body { margin: 0; padding: 0; } " +
    "body { font-family: " + fontFamily + "; font-size: " + fontSize + "; line-height: " + bodyLineHeight + "; color: #000000; text-align: left; } " +
    "h1 { font-size: " + h1Size + "; font-weight: bold; margin: " + h1Margin + "; text-align: center; color: " + accentColor + "; } " +
    "h2 { font-size: " + h2Size + "; font-weight: bold; margin: " + h2Margin + "; text-transform: " + h2Transform + "; border-bottom: " + h2Border + "; padding-bottom: " + h2Padding + "; text-align: left; color: " + accentColor + "; } " +
    "h3 { font-size: " + h3Size + "; font-weight: bold; text-align: left; color: #000000; } " +
    "h4 { font-size: " + h4Size + "; font-weight: bold; text-align: left; color: #000000; } " +
    "p { font-size: " + fontSize + "; margin: " + pMargin + "; line-height: " + bodyLineHeight + "; text-align: " + textAlign + "; } " +
    bulletCss + " li { font-size: " + fontSize + "; margin-bottom: " + liMargin + "; line-height: " + bodyLineHeight + "; text-align: " + textAlign + "; } " +
    linkCss + " " + doiCss + " " + noUnderlinesCss + " " + kerningCss + " " + orphanCss + " " + bwLinkCss + " " + monoBadgesCss + " " + consistentIndentCss + " " + itemDividersCss + " " + removeShadowsCss + " " + stableTablesCss + " " + highContrastCss + " " + grayscaleCss + " " + pageBreakCss + " " +
    ".resume-timeline-item { margin-bottom: " + timelineMargin + "; } " +
    ".resume-timeline-item-header { margin-bottom: 2pt !important; } " +
    ".resume-position-title { margin: 0 0 1pt 0; font-size: 11.5pt; font-weight: bold; } " +
    ".resume-company-name { margin: 0 0 1pt 0; font-size: 11pt; font-style: italic; } " +
    ".resume-position-time { margin: 0 0 4pt 0; font-weight: normal; color: #333333; font-size: 10pt; } " +
    "img { max-width: 100%; height: auto; border: none; } " +
    "ul, ol { margin-top: 0 !important; padding-top: 0 !important; } " +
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
  // Map each entry to the classic timeline structure.
  return ApplyPubLimit(Entries, Options).map((entry) => {
    // The DOI line per the DoiStyle and RemoveDois flags.
    let doiLine = "";
    const doi = DoiOf(entry);
    if (doi && !Options.RemoveDois) {
      if (Options.DoiStyle === "plain") {
        doiLine = "<div class=\"doi-link\">DOI: " + EscapeHtml(doi) + "</div>";
      } else {
        doiLine = "<div><a class=\"doi-link\" href=\"https://doi.org/" + EscapeHtml(doi) + "\">doi.org/" + EscapeHtml(doi) + "</a></div>";
      }
    }
    // Compose the item: title, venue, time, and the DOI line.
    return BuildItem(
      EscapeHtml(CleanText(entry.Title, Options)),
      MaybeTopTier(entry.Venue, Options),
      "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(entry.Time, Options)) + "</div>" + doiLine,
    );
  }).join("");
}

// Build the skills section (flat paragraph or categorized list).
function BuildSkills(Options) {
  // The flat single-paragraph variant.
  if (Options.FlattenSkills) {
    const all = Skills.map((category) => category.Items.join(", ")).join(" \u2022 ");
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

// Build the experience section from the profile data.
function BuildExperience(Options) {
  // Map each role to the classic timeline structure.
  return (Profile.Experience || []).map((role) => {
    // Render the role bullets when present.
    const bullets = (role.Bullets || []).filter(Boolean).map((bullet) => BuildBullet(bullet, Options)).join("");
    return BuildItem(
      EscapeHtml(CleanText(role.Title, Options)),
      EscapeHtml(CleanText(role.Org || "", Options)),
      "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(role.Time || "", Options)) + "</div>" +
        (bullets ? "<div class=\"resume-timeline-item-desc\"><ul>" + bullets + "</ul></div>" : ""),
    );
  }).join("");
}

// Build the education section from the profile data.
function BuildEducation(Options) {
  // Map each degree to a timeline item.
  return (Profile.Education || []).map((degree) => {
    // Compact education drops the institution details line.
    const meta = Options.CompactEdu ? "" : EscapeHtml(CleanText(degree.Org || "", Options));
    return BuildItem(
      EscapeHtml(CleanText(degree.Title, Options)),
      meta,
      "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(degree.Time || "", Options)) + "</div>",
    );
  }).join("");
}

// Build the awards section from the profile data.
function BuildAwards(Options) {
  // Map each award to a timeline item.
  return (Profile.Awards || []).map((award) => BuildItem(
    EscapeHtml(CleanText(award.Title, Options)),
    EscapeHtml(CleanText(award.Org || "", Options)),
    "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(award.Time || "", Options)) + "</div>",
  )).join("");
}

// Build the scholar rankings table.
function BuildRankings(Options) {
  // Skip the table entirely when stats are hidden.
  if (Options.HideStats) {
    return "";
  }
  // The flattened single-line variant for ATS parsers.
  if (Options.FlattenSnapshot) {
    const line = ScholarRankings.Rows.slice(0, 3).map((row) => row.Topic + " (World " + row.WorldRank + ", " + row.Percentile + "th percentile)").join("; ");
    return "<p>" + EscapeHtml(line) + "</p>";
  }
  // The full table with the classic's stable-table CSS.
  const rows = ScholarRankings.Rows.map((row) =>
    "<tr><td>" + EscapeHtml(row.Topic) + "</td><td>" + EscapeHtml(row.Window) + "</td><td>" + EscapeHtml(String(row.WorldRank)) + "</td><td>" + EscapeHtml(String(row.Percentile)) + "</td></tr>").join("");
  return "<table><thead><tr><th>Field</th><th>Window</th><th>World Rank</th><th>Percentile</th></tr></thead><tbody>" + rows + "</tbody></table>";
}

// Build the projects section with its links.
function BuildProjects(Options) {
  // Map each project to a timeline item with its links.
  return Projects.map((project) => {
    // Render the project links per the URL flags.
    const links = (project.Links || [])
      .map((link) => BuildLink(link.Url, link.Label, Options))
      .filter(Boolean)
      .map((html) => "<span class=\"tech-tag\">" + html + "</span>")
      .join(" ");
    const badge = project.Badge && project.Badge.Text ? "<span class=\"badge\">" + EscapeHtml(project.Badge.Text) + "</span> " : "";
    return BuildItem(
      badge + EscapeHtml(CleanText(project.Title, Options)),
      links,
      (project.Desc ? "<div class=\"resume-timeline-item-desc\"><p>" + EscapeHtml(CleanText(project.Desc, Options)) + "</p></div>" : ""),
    );
  }).join("");
}

// Build a certifications section.
function BuildCertifications(Entries, Options) {
  // Map each certificate to a timeline item.
  return Entries.map((entry) => BuildItem(
    EscapeHtml(CleanText(entry.Title, Options)),
    EscapeHtml(CleanText(entry.Issuer || "", Options)),
    "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(entry.Time || "", Options)) + "</div>",
  )).join("");
}

// Build the books section.
function BuildBooks(Options) {
  // Map each book to a timeline item.
  return Books.map((book) => BuildItem(
    EscapeHtml(CleanText(book.Title, Options)),
    EscapeHtml(CleanText(book.Publisher || book.Venue || "", Options)),
    "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(book.Time || "", Options)) + "</div>",
  )).join("");
}

// Build the talks section.
function BuildTalks(Options) {
  // Map each talk to a timeline item.
  return ConferenceTalks.map((talk) => {
    // Render the talk links per the URL flags.
    const links = (talk.Links || [])
      .map((link) => BuildLink(link.Url, link.Label, Options))
      .filter(Boolean)
      .join(" ");
    return BuildItem(
      EscapeHtml(CleanText(talk.Title, Options)),
      EscapeHtml(CleanText(talk.Venue || "", Options)) + (links ? " \u2014 " + links : ""),
      "<div class=\"resume-position-time\">" + EscapeHtml(FormatTime(talk.Time || "", Options)) + "</div>",
    );
  }).join("");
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
      return "<p>" + EscapeHtml(LatinOnly(CleanText(Profile.Biography || "", Options), Options)) + "</p>";
    case "LongBiography":
      return "<p>" + EscapeHtml(LatinOnly(CleanText(Profile.LongBiography || "", Options), Options)) + "</p>";
    case "Experience":
      return BuildExperience(Options);
    case "Education":
      return BuildEducation(Options);
    case "OfficialScientificAwards":
      return BuildAwards(Options);
    case "AuthoredBooks":
      return BuildBooks(Options);
    case "ScholarRankings":
      return BuildRankings(Options);
    case "ConferencesTalks":
      return BuildTalks(Options);
    case "CodesDatasets":
      return BuildProjects(Options);
    case "PublishedPapers":
      return BuildPublications(Papers, Options);
    case "PublishedConferences":
      return BuildPublications(ConferencePapers, Options);
    case "PublishedBookChapters":
      return BuildPublications(BookChapters, Options);
    case "SkillsTools":
      return BuildSkills(Options);
    case "RecentCertifications":
      return BuildCertifications(Certifications, Options);
    case "CareerCertificationsExaminations":
      return BuildCertifications(CareerCertifications, Options);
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
  const emails = (Profile.Contact || []).filter((item) => (item.Url || "").startsWith("mailto:")).map((item) => item.Url.replace("mailto:", ""));
  const contactLine = options.ExcludeSocials ? emails.join(" | ") : [...emails, "hossambalaha.github.io"].join(" | ");
  const header =
    "<h1>" + EscapeHtml(Profile.Name) + "</h1>" +
    (options.TargetPosition ? "<p style=\"text-align:center\"><strong>" + EscapeHtml(options.TargetPosition) + "</strong></p>" : "") +
    "<p style=\"text-align:center\">" + EscapeHtml(Profile.Headline) + "</p>" +
    "<p style=\"text-align:center\">" + EscapeHtml(Profile.SecondaryHeadline) + "</p>" +
    "<p style=\"text-align:center\" class=\"resume-position-time\">" + contactLine + "</p>" +
    (options.IncludePhoto ? "<p style=\"text-align:center\"><img alt=\"\" src=\"avatar.jpg\" style=\"width:96px;height:96px\"></p>" : "");
  // Build the enabled sections in the classic's order.
  let sectionIndex = 0;
  const sections = [];
  for (const section of WordSectionCatalog) {
    // Skip disabled and data-less sections.
    if (!enabled(section.Key) || section.NoData) {
      continue;
    }
    const body = BuildSectionBody(section.Key, options);
    // Skip empty sections when RemoveEmpty is set.
    if (options.RemoveEmpty && !body) {
      continue;
    }
    // Prefix the roman numeral when section numbering is on.
    const numeral = options.SectionNumbers ? roman[sectionIndex] + ". " : "";
    sections.push({ Id: "sec-" + section.Key, Title: numeral + section.Name, Body: body });
    sectionIndex += 1;
  }
  const sectionHtml = sections.map((section) =>
    "<h2 class=\"resume-section-title\" id=\"" + section.Id + "\">" + EscapeHtml(section.Title) + "</h2>" + section.Body).join("");
  // Build the optional table of contents with internal links.
  const tocHtml = options.Toc && sections.length
    ? "<h2 class=\"resume-section-title\" id=\"toc\">Table of Contents</h2>" +
      sections.map((section) => "<p class=\"toc-line\"><a href=\"#" + section.Id + "\">" + EscapeHtml(section.Title) + "</a></p>").join("")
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
  // Build the optional URL directory appendix.
  let directoryHtml = "";
  if (options.UrlDirectory) {
    // Collect every project link not excluded.
    const directory = [];
    for (const project of Projects) {
      for (const link of project.Links || []) {
        if (!options.ExcludeExternal || !/github\.com|youtube\.com|youtu\.be/i.test(link.Url)) {
          directory.push({ Label: project.Title, Url: link.Url });
        }
      }
    }
    if (directory.length) {
      directoryHtml = "<h2 class=\"resume-section-title\" id=\"url-directory\">URL Directory</h2>" +
        "<ul>" + directory.map((item) => "<li>" + EscapeHtml(item.Label) + ": <a href=\"" + EscapeHtml(item.Url) + "\">" + EscapeHtml(PrettyUrl(item.Url, options)) + "</a></li>").join("") + "</ul>";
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
  const monthYear = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
  let closingHtml = "";
  if (options.Closing) {
    closingHtml += "<p>References and full citation lists are available upon request.</p>";
  }
  if (options.ConfidentialityNotice) {
    closingHtml += "<p style=\"font-size:9pt;color:#555555\">This document is confidential and intended solely for the named recipient. Redistribution without written consent is prohibited.</p>";
  }
  // Build the footer lines.
  const footerLines = [];
  if (options.NameFooter) {
    footerLines.push(Profile.Name);
  }
  if (options.DocumentControl) {
    const versionTag = options.FooterVersion ? (" \u2014 " + EscapeHtml(options.FooterVersion)) : "";
    footerLines.push("Generated " + monthYear + versionTag + " from hossambalaha.github.io");
  }
  if (!options.RemoveDesigner) {
    footerLines.push("Customization designed by Hossam Magdy Balaha");
  }
  const footerHtml = footerLines.length
    ? "<div style=\"margin-top:10pt\">" + footerLines.map((line) => "<p class=\"footer-line\">" + line + "</p>").join("") + "</div>"
    : "";
  // Build the optional QR code image from its data URI.
  const qrHtml = options.QrCode && options.QrDataUri
    ? "<p style=\"text-align:center\"><img alt=\"Live CV QR code\" src=\"" + options.QrDataUri + "\" style=\"width:90px;height:90px\"></p>"
    : "";
  // Build the watermark VML (ported from the classic).
  let watermarkVml = "";
  if (options.Watermark !== "none") {
    watermarkVml = "<v:shape id=\"Watermark\" type=\"#x0000_t136\" style=\"position:absolute;left:0;top:0;width:650pt;height:150pt;rotation:315;z-index:-251658752;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin\" fillcolor=\"#C0C0C0\" stroked=\"f\" o:allowincell=\"f\"><v:fill opacity=\".15\"/><v:textbox style=\"mso-fit-shape-to-text:t\" inset=\"0,0,0,0\"><w:txbxContent><p class=\"MsoNormal\" align=\"center\"><span style=\"font-size:88pt;font-family:Calibri,sans-serif;color:#C0C0C0;font-weight:bold;\">" + options.Watermark.toUpperCase() + "</span></p></w:txbxContent></v:textbox></v:shape>";
  }
  // Compose the final HTML document; in preview mode wrap the same
  // content in the classic's WordPage shell — a gray desk, a white page
  // with real page margins, and a soft page shadow.
  const pageContent = header + tocHtml + snapshotHtml + sectionHtml + directoryHtml + glossaryHtml + closingHtml + atsHtml + qrHtml + footerHtml;
  if (ForPreview) {
    // The classic's preview shell: page metrics from the same options.
    const paperSize = options.Paper || "8.5in 11.0in";
    const marginPt = ConvertMarginToPoints(options.Margin || "0.75in");
    const pageSize = String(paperSize).trim().split(/\s+/);
    return "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Live Preview</title><style>" +
      "html { background: #f3f2f1; } " +
      "body { margin: 0; padding: 16px; background: #f3f2f1; } " +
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
export async function DownloadWordDocument(Options) {
  // Resolve the merged options and build the document HTML.
  const options = { ...DefaultWordOptions, ...Options };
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
