// The research-effort timeline rail for the Scholar Rankings page.
//
// Mines the shared data files for milestone moments — degrees, roles,
// first and latest publications, talks, and certifications — and lays
// them out as a compact vertical timeline in the page's right rail,
// colored by effort type so the journey reads at a glance.
import {
  Books,
  Certifications,
  ConferencePapers,
  ConferenceTalks,
  Papers,
  Profile,
} from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Extract the four-digit year from a time text.
function YearOf(Text) {
  // Match the first 19xx/20xx occurrence.
  const match = String(Text || "").match(/(19|20)\d{2}/);
  return match ? Number(match[0]) : 0;
}

// Shorten a publication title for the timeline's dense layout.
function ShortTitle(Title) {
  // Trim to sixty characters on a word boundary.
  const text = String(Title || "");
  return text.length > 60 ? text.slice(0, 57).replace(/\s+\S*$/, "") + "…" : text;
}

// Build the ordered milestone list from the shared data.
function BuildMilestones() {
  // Start with an empty collector.
  const items = [];
  // One milestone per degree.
  for (const degree of Profile.Education || []) {
    items.push({
      Year: YearOf(degree.Time),
      Title: degree.Title,
      Sub: degree.Org || "",
      Type: "education",
    });
  }
  // One milestone per role (the work effort).
  for (const role of Profile.Experience || []) {
    items.push({
      Year: YearOf(role.Time),
      Title: role.Title,
      Sub: role.Org || "",
      Type: "work",
    });
  }
  // The first and latest journal articles as research anchors.
  const paperYears = Papers.map(YearOf).filter(Boolean).sort((a, b) => a - b);
  if (paperYears.length) {
    const first = Papers.find((entry) => YearOf(entry.Time) === paperYears[0]);
    items.push({ Year: paperYears[0], Title: ShortTitle(first ? first.Title : "First journal article"), Sub: "First journal article", Type: "paper" });
    items.push({ Year: paperYears[paperYears.length - 1], Title: ShortTitle(Papers[Papers.length - 1].Title), Sub: "Latest journal article", Type: "paper" });
  }
  // The latest conference talk.
  const talkYears = ConferenceTalks.map(YearOf).filter(Boolean).sort((a, b) => a - b);
  if (talkYears.length) {
    items.push({ Year: talkYears[talkYears.length - 1], Title: "Conference talks ongoing", Sub: ConferenceTalks.length + " talks since " + talkYears[0], Type: "conference" });
  }
  // The authored books.
  if (Books.length) {
    items.push({ Year: YearOf(Books[Books.length - 1].Time), Title: "Authored " + Books.length + " book" + (Books.length > 1 ? "s" : ""), Sub: "Authored books", Type: "paper" });
  }
  // The first certification.
  if (Certifications.length) {
    const first = Certifications[Certifications.length - 1];
    items.push({ Year: YearOf(first.Time), Title: "Certifications ongoing", Sub: Certifications.length + " certifications", Type: "cert" });
  }
  // Drop empty-year entries, then sort newest-first for the rail.
  return items.filter((item) => item.Year > 0).sort((a, b) => b.Year - a.Year);
}

// Export the timeline rail component.
export default function TimelineRail() {
  const { t } = useLang();
  // Compute the milestones once per mount.
  const milestones = BuildMilestones();

  // Render the sticky vertical timeline.
  return (
    <aside aria-label={t("Effort Timeline")} className="timeline-rail">
      <div className="timeline-rail-title">{t("Effort Timeline")}</div>
      <ol className="timeline-list">
        {milestones.map((item, index) => (
          <li className={"timeline-item type-" + item.Type} key={index}>
            <span aria-hidden="true" className="timeline-dot"/>
            <span className="timeline-year">{item.Year}</span>
            <span className="timeline-body">
              <span className="timeline-text">{item.Title}</span>
              {item.Sub ? <span className="timeline-sub">{t(item.Sub)}</span> : null}
            </span>
          </li>
        ))}
      </ol>
      <div className="timeline-legend">
        <span><i aria-hidden="true" className="tl-dot education"/> {t("Education")}</span>
        <span><i aria-hidden="true" className="tl-dot work"/> {t("Work")}</span>
        <span><i aria-hidden="true" className="tl-dot paper"/> {t("Papers")}</span>
        <span><i aria-hidden="true" className="tl-dot conference"/> {t("Talks")}</span>
        <span><i aria-hidden="true" className="tl-dot cert"/> {t("Certs")}</span>
      </div>
    </aside>
  );
}
