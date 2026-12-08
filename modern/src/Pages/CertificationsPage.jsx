// The Certifications page: recent certifications and career examinations
// behind tabs with keyword filtering.
import { useMemo, useState } from "react";

import { EntryCard, FilterBar, PageHeader, TabRow } from "@/Components/Ui";
import PageAnalytics from "@/Components/PageAnalytics";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { CertificationGroups, FilterByQuery } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Pull the four-digit year out of a certification's date text.
function YearOf(entry) {
  // The recent group dates live in the time blocks; career entries
  // carry a plain Time field with the exam date and score.
  const text = [(entry.TimeBlocks || []).map((block) => block.Text).join(" "), entry.Time || ""].join(" ");
  const match = text.match(/(19|20)\d{2}/);
  return match ? match[0] : "";
}

// Export the Certifications page component.
export default function CertificationsPage() {
  const { t } = useLang();
  // Hold the active tab and the keyword filter.
  const [activeKey, setActiveKey] = useState(CertificationGroups[0].Key);
  const [query, setQuery] = useState("");

  // Resolve the active group and its filtered entries.
  const activeGroup = CertificationGroups.find((group) => group.Key === activeKey) || CertificationGroups[0];
  const filtered = useMemo(() => FilterByQuery(activeGroup.Entries, query), [activeGroup, query]);

  // Derive the certifications analytics datasets once from the shared data.
  const analytics = useMemo(() => {
    // Every certification across both groups, with its year and issuer.
    const all = CertificationGroups.flatMap((group) => group.Entries);
    const career = CertificationGroups.find((group) => group.Key === "career");
    const recent = CertificationGroups.find((group) => group.Key === "recent");
    // The per-year histogram and the running cumulative total.
    const yearMap = new Map();
    for (const entry of all) {
      const year = YearOf(entry);
      if (year) {
        yearMap.set(year, (yearMap.get(year) || 0) + 1);
      }
    }
    const byYear = Array.from(yearMap.entries())
      .map(([year, count]) => ({ Label: year, Certifications: count }))
      .sort((a, b) => Number(a.Label) - Number(b.Label));
    let running = 0;
    const cumulative = byYear.map((row) => {
      running += row.Certifications;
      return { ...row, Cumulative: running };
    });
    // The issuer mix (top eight by count).
    const issuerMap = new Map();
    for (const entry of all) {
      const issuer = String(entry.Issuer || "").split(" (")[0];
      if (issuer) {
        issuerMap.set(issuer, (issuerMap.get(issuer) || 0) + 1);
      }
    }
    const byIssuer = Array.from(issuerMap.entries())
      .map(([issuer, count]) => ({ Label: issuer.length > 24 ? issuer.slice(0, 22) + "…" : issuer, Value: count }))
      .sort((a, b) => b.Value - a.Value)
      .slice(0, 8);
    // The career examinations by issuer.
    const careerMap = new Map();
    for (const entry of (career ? career.Entries : [])) {
      const issuer = String(entry.Issuer || "").split(" (")[0];
      if (issuer) {
        careerMap.set(issuer, (careerMap.get(issuer) || 0) + 1);
      }
    }
    const careerByIssuer = Array.from(careerMap.entries())
      .map(([issuer, count]) => ({ Label: issuer, Exams: count }))
      .sort((a, b) => b.Exams - a.Exams);
    // The stat strip: totals, issuers, and the busiest year.
    const busiest = byYear.reduce((best, row) => (row.Certifications > (best ? best.Certifications : 0) ? row : best), null);
    const statsRow = [
      { Value: all.length, Label: "Total Certificates" },
      { Value: issuerMap.size, Label: "Distinct Issuers" },
      { Value: recent ? recent.Entries.length : 0, Label: "Recent Certifications" },
      { Value: career ? career.Entries.length : 0, Label: "Career Examinations" },
      { Value: busiest ? busiest.Label : "—", Label: "Busiest Year" },
    ];
    return { statsRow, byYear, cumulative, byIssuer, careerByIssuer };
  }, []);

  // The chart cards for the certifications analytics section.
  const analyticsCharts = [
    {
      Id: "certifications-by-year",
      Type: "bar",
      Title: "Certifications by Year",
      Note: "Completion dates across both the recent certifications and the career examinations.",
      Data: analytics.byYear,
      XKey: "Label",
      Series: [{ Key: "Certifications", Name: "Certifications" }],
    },
    {
      Id: "certifications-issuers",
      Type: "donut",
      Title: "Top Certification Issuers",
      Note: "The platform and institution mix of the full certificate record.",
      Data: analytics.byIssuer,
      XKey: "Label",
      Series: [{ Key: "Value", Name: "Certifications" }],
    },
    {
      Id: "certifications-cumulative",
      Type: "line",
      Title: "Cumulative Certifications",
      Note: "The running total of certificates earned over the years.",
      Data: analytics.cumulative,
      XKey: "Label",
      Series: [{ Key: "Cumulative", Name: "Cumulative total" }],
    },
    {
      Id: "career-exams-by-issuer",
      Type: "hbar",
      Title: "Career Examinations by Issuer",
      Note: "Standardized and professional examinations grouped by examining body.",
      Data: analytics.careerByIssuer,
      XKey: "Label",
      Series: [{ Key: "Exams", Name: "Examinations" }],
    },
  ];

  // Render one entry card per certification.
  function RenderCertification(entry) {
    // Collect the certificate link from the entry's time blocks. The
    // certificate PDFs live at the site root (with the classic view), so
    // relative paths gain a "../" prefix to escape the /modern/ sub-path.
    const links = [];
    for (const block of entry.TimeBlocks || []) {
      if (block.Url) {
        const url = block.Url.startsWith("http") ? block.Url : "../" + block.Url;
        links.push({ Label: block.LinkLabel || "Open or Download", Url: url });
      }
    }
    // Career examination entries carry a plain Time field (the date with
    // the score or hours) instead of time blocks — mirror the classic
    // view's renderer so those dates, scores, and hours always show.
    let metaParts = (entry.TimeBlocks || [])
      .filter((block) => !block.Url)
      .map((block) => block.Text)
      .join(" • ");
    if (!entry.TimeBlocks && entry.Time) {
      metaParts = entry.Time;
    }
    // The classic renderer also supports per-entry links (label, URL, and
    // display text) — honor them for both groups.
    for (const link of entry.Links || []) {
      if (link.Url) {
        const url = link.Url.startsWith("http") ? link.Url : "../" + link.Url;
        links.push({ Label: link.LinkLabel || link.Label || "Open or Download", Url: url });
      }
    }
    return (
      <EntryCard
          key={entry.Title}
          Links={links}
          Meta={metaParts}
          Title={entry.Title}
          Venue={entry.Issuer}
      />
    );
  }

  // Render the page with tabs and the filtered list.
  return (
    <div>
      <Seo
          Description={"Professional certifications and examinations of Hossam Magdy Balaha: " + CertificationGroups.reduce((sum, group) => sum + group.Entries.length, 0) + " certificates from Coursera, Google, Springer Nature, CITI, EEE, and more."}
          Title="Certifications & Examinations"
      />
      <PageHeader
          Subtitle="Completed courses, editorial training, and standardized examinations."
          Title="Certifications & Examinations"
      />

      {/* The certification summary strip. */}
      <h2 className="result-group-label" id="certification-summary">{t("Certification Summary")}</h2>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-value">{CertificationGroups.reduce((sum, group) => sum + group.Entries.length, 0)}</span>
          <span className="stat-label">{t("Total Certificates")}</span>
        </div>
        {CertificationGroups.map((group) => (
          <div className="stat-card" key={group.Key}>
            <span className="stat-value">{group.Entries.length}</span>
            <span className="stat-label">{group.Label}</span>
          </div>
        ))}
      </div>

            <h2 className="result-group-label" id="browse-certifications">{t("Browse Certifications")}</h2>

      <TabRow
          ActiveKey={activeKey}
          OnSelect={setActiveKey}
          Tabs={CertificationGroups.map((group) => ({ Count: group.Entries.length, Key: group.Key, Label: group.Label }))}
      />
      <FilterBar Count={filtered.length} OnQueryChange={setQuery} Query={query}/>
      {filtered.map((entry, index) => (
        <Reveal delay={Math.min(index, 6) * 40} key={entry.Title}>
          {RenderCertification(entry)}
        </Reveal>
      ))}
      {filtered.length === 0 ? <div className="search-empty">{t("No certifications match the keyword.")}</div> : null}

      {/* The page analytics: the certification record at a glance. */}
      <PageAnalytics
          Charts={analyticsCharts}
          Id="certifications-analytics"
          Note="Every figure below is computed live from the shared CV data."
          Stats={analytics.statsRow}
          Title="Certifications Analytics"
      />
    </div>
  );
}
