// The Certifications page: recent certifications and career examinations
// behind tabs with keyword filtering — every certificate opens in the
// built-in certificate viewer modal (PDF or image) with download, open,
// copy-link, and print actions.
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

import CertificateViewerModal, { ResolveCertificateUrl } from "@/Components/CertificateViewerModal";
import FileActions from "@/Components/FileActions";
import { EntryCard, FilterBar, PageHeader, TabRow } from "@/Components/Ui";
import PageAnalytics from "@/Components/PageAnalytics";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { CertificationGroups, FilterByQuery } from "@/Data/DataIndex";
import { PublicationSlug } from "@/Utils/Exports";

import { useLang } from "@/Data/LanguageContext";

// Pull the four-digit year out of a certification's date text.
function YearOf(entry) {
  // The recent group dates live in the time blocks; career entries
  // carry a plain Time field with the exam date and score.
  const text = [(entry.TimeBlocks || []).map((block) => block.Text).join(" "), entry.Time || ""].join(" ");
  const match = text.match(/(19|20)\d{2}/);
  return match ? match[0] : "";
}

// Detect whether a URL points at a certificate file the viewer can embed.
function IsCertificateFile(url) {
  // Local asset paths and any direct PDF/image URL open in the viewer.
  return /\.(pdf|jpe?g|png|webp|gif)(\?|$)/i.test(String(url || ""));
}

// The stable anchor id for one certification entry.
function CertificationId(entry) {
  return "cert-" + PublicationSlug(entry.Title);
}

// Export the Certifications page component.
export default function CertificationsPage() {
  const { t } = useLang();
  // Read the route so deep-linked certification anchors can flash their card.
  const location = useLocation();
  // Hold the active tab and the keyword filter.
  const [activeKey, setActiveKey] = useState(CertificationGroups[0].Key);
  const [query, setQuery] = useState("");
  // Hold the certificate currently open in the viewer modal.
  const [viewerCert, setViewerCert] = useState(null);
  // Hold the entry whose card is flashing from a deep link.
  const [flashId, setFlashId] = useState("");

  // Deep-link flash: when the route carries #cert-<slug> (from the search
  // page or a copied link), switch to the tab that owns that entry, clear
  // the filters, center its card, and flash it for two seconds.
  useEffect(() => {
    const anchor = location.hash ? location.hash.replace(/^#/, "") : "";
    if (!anchor.startsWith("cert-")) {
      return undefined;
    }
    // Find the entry and the group that owns it.
    let target = null;
    let targetGroup = null;
    for (const group of CertificationGroups) {
      const found = group.Entries.find((entry) => CertificationId(entry) === anchor);
      if (found) {
        target = found;
        targetGroup = group;
        break;
      }
    }
    if (!target) {
      return undefined;
    }
    // Clear the filter and land on the owning tab so the card is visible.
    setQuery("");
    setActiveKey(targetGroup.Key);
    setFlashId(anchor);
    const focusTimer = window.setTimeout(() => {
      const element = document.getElementById(anchor);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 420);
    const clearTimer = window.setTimeout(() => setFlashId(""), 2200);
    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(clearTimer);
    };
  }, [location.hash]);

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
    // Collect the certificate links from the entry's time blocks. The
    // certificate files ship inside the app's own public folder, so the
    // classic's relative paths resolve directly; certificate files open
    // in the viewer modal, external links stay plain anchors. A URL
    // block's lead-in text (e.g., "Credly Badge (NSF I-Corps™ National
    // Team):") becomes the chip's label so multiple links stay
    // distinguishable — the classic's LinkLabel is the fallback.
    const links = [];
    for (const block of entry.TimeBlocks || []) {
      if (block.Url) {
        const url = ResolveCertificateUrl(block.Url);
        const leadIn = String(block.Text || "").replace(/:\s*$/, "").trim();
        const label = leadIn || block.LinkLabel || "View Certificate";
        if (IsCertificateFile(url)) {
          links.push({
            FileUrl: url,
            Label: label,
            OnClick: () => setViewerCert({ Issuer: entry.Issuer, Meta: leadIn || (entry.TimeBlocks || []).map((b) => b.Text).find((text) => /completed|issued/i.test(text || "")) || "", Title: entry.Title, Url: url }),
          });
        } else {
          links.push({ Label: label, Url: url });
        }
      }
    }
    // Career examination entries carry a plain Time field (the date with
    // the score or hours) instead of time blocks — mirror the classic
    // view's renderer so those dates, scores, and hours always show. The
    // classic's Separated flag puts each time block on its own line.
    let metaParts = (entry.TimeBlocks || [])
      .filter((block) => !block.Url)
      .map((block) => block.Text)
      .join(entry.Separated ? "\n" : " • ");
    if (!entry.TimeBlocks && entry.Time) {
      metaParts = entry.Time;
    }
    // The classic renderer also supports per-entry links (label, URL, and
    // display text) — honor them for both groups.
    for (const link of entry.Links || []) {
      if (link.Url) {
        const url = ResolveCertificateUrl(link.Url);
        const label = link.LinkLabel || String(link.Label || "").replace(/:\s*$/, "") || "View Certificate";
        if (IsCertificateFile(url)) {
          links.push({
            FileUrl: url,
            Label: label,
            OnClick: () => setViewerCert({ Issuer: entry.Issuer, Title: entry.Title, Url: url }),
          });
        } else {
          links.push({ Label: label, Url: url });
        }
      }
    }
    // Split the links into plain anchors and viewer actions so the card
    // renders each kind correctly: file links open through the redesigned
    // file action cluster (open pill + quick download + new tab).
    const plainLinks = links.filter((link) => link.Url);
    const viewerLinks = links.filter((link) => link.OnClick);
    return (
      <div className={"entry-anchor" + (flashId === CertificationId(entry) ? " surprise-flash" : "")} id={CertificationId(entry)}>
        <EntryCard
            Links={plainLinks}
            Meta={metaParts || null}
            MetaSeparated={!!entry.Separated}
            Title={entry.Title}
            Venue={entry.Issuer}
        >
          {viewerLinks.length ? (
            <div className="link-row cert-viewer-row">
              {viewerLinks.map((link) => (
                <FileActions
                    AriaLabel={link.Label + (entry.Issuer ? " — " + entry.Issuer : "")}
                    key={link.Label}
                    Label={link.Label}
                    OnOpen={link.OnClick}
                    Url={link.FileUrl || ""}
                />
              ))}
            </div>
          ) : null}
        </EntryCard>
      </div>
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

      {/* The certificate viewer modal for any certificate file. */}
      <CertificateViewerModal Certificate={viewerCert} OnClose={() => setViewerCert(null)}/>
    </div>
  );
}
