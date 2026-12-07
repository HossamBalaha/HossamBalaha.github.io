// The Certifications page: recent certifications and career examinations
// behind tabs with keyword filtering.
import { useMemo, useState } from "react";

import { EntryCard, FilterBar, PageHeader, TabRow } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { CertificationGroups, FilterByQuery } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Export the Certifications page component.
export default function CertificationsPage() {
  const { t } = useLang();
  // Hold the active tab and the keyword filter.
  const [activeKey, setActiveKey] = useState(CertificationGroups[0].Key);
  const [query, setQuery] = useState("");

  // Resolve the active group and its filtered entries.
  const activeGroup = CertificationGroups.find((group) => group.Key === activeKey) || CertificationGroups[0];
  const filtered = useMemo(() => FilterByQuery(activeGroup.Entries, query), [activeGroup, query]);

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
    // Join the non-link time blocks into the meta line.
    const metaParts = (entry.TimeBlocks || [])
      .filter((block) => !block.Url)
      .map((block) => block.Text)
      .join(" • ");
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
    </div>
  );
}
