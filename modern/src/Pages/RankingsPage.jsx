// The Scholar Rankings page: the Top-1000 statistics, the effort stat
// strip, the scholarly service record, and the full ranking table with
// certificate links. The charts and the forecast live on the dedicated
// Research Analytics page.
import { FaChartArea, FaPenNib } from "react-icons/fa";
import { Link } from "react-router-dom";

import { PageHeader, StatGrid } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import {
  Books,
  CareerCertifications,
  Certifications,
  ConferencePapers,
  ConferenceTalks,
  Papers,
  Profile,
  ScholarRankings,
  ScholarService,
  ScholarStats,
} from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Export the Scholar Rankings page component.
export default function RankingsPage() {
  const { t } = useLang();
  // Compute the effort statistics straight from the shared data files.
  const effortStats = [
    { Value: String(Papers.length), Label: t("Journal Articles") },
    { Value: String(ConferencePapers.length), Label: t("Conference Papers") },
    { Value: String(ConferenceTalks.length), Label: t("Talks Given") },
    { Value: String((Profile.Experience || []).length), Label: t("Professional Roles") },
    { Value: String(Certifications.length + CareerCertifications.length), Label: t("Certifications") },
    { Value: String(Books.length), Label: t("Authored Books") },
  ];

  // Render the stats grid, the effort strip, the analytics doorway,
  // the scholarly service record, and the ranking table.
  return (
    <div>
      <Seo
          Description="Citation metrics and scholar rankings of Hossam Magdy Balaha: 3,000+ citations, h-index 30, i10-index 65, Top-1000 scholar in AI in cancer detection, and Top 2% scientist globally."
          Title="Scholar Rankings & Analytics"
      />
      <PageHeader
          Subtitle={ScholarRankings.Title + " — The1000 Scholar Index."}
          Title="Scholar Rankings"
      />
      {/* The data-freshness chip: when the metrics were last verified. */}
      <p className="freshness-row">
        <span className="freshness-chip" title={t("The date the underlying metrics were captured.")}>
          {t("Data updated:")} {ScholarStats.Updated}
        </span>
        <a className="freshness-chip freshness-link"
           href={ScholarStats.ProfileUrl}
           rel="noopener noreferrer"
           target="_blank"
        >
          {t("View on Google Scholar")}
        </a>
      </p>

      {/* The summary statistics strip. */}
      <StatGrid Stats={ScholarRankings.Stats}/>

      {/* The effort stat strip computed from the shared data. */}
      <h2 className="result-group-label" id="research-effort">{t("Research Effort")}</h2>
      <StatGrid Stats={effortStats}/>

      {/* The doorway to the dedicated analytics dashboard: the charts
          and the forecast moved there so this page stays light. */}
      <Reveal>
        <div className="card analytics-link-card">
          <div>
            <h3 className="card-title">{t("Research Analytics dashboard")}</h3>
            <p className="xp-desc">
              The publication trajectory, the output mix, the top venues and keywords,
              certifications by year, and the effort charts — with hover tooltips on every
              series and the citation forecast.
            </p>
          </div>
          <Link className="link-chip" to="/analytics">
            <FaChartArea aria-hidden="true"/> {t("Open the full analytics")}
          </Link>
        </div>
      </Reveal>

      {/* The scholarly service record: stats, editorial roles, journals. */}
      <h2 className="result-group-label" id="scholarly-service">{t("Scholarly Service")}</h2>
      <StatGrid Stats={ScholarService.Stats}/>
      <div className="xp-grid xp-grid-two">
        {ScholarService.EditorialRoles.map((role) => (
          <Reveal key={role.Title}>
            <article className="card xp-card">
              <div className="xp-head">
                <span aria-hidden="true" className="xp-icon"><FaPenNib/></span>
                <div>
                  <h3 className="xp-title">{role.Title}</h3>
                  <span className="xp-org">{role.Org}</span>
                </div>
              </div>
              <div className="xp-time">{[role.Time, role.Location].filter(Boolean).join(" · ")}</div>
              {role.Description ? <p className="xp-desc">{role.Description}</p> : null}
              {role.CertificateUrl ? (
                <div className="link-row">
                  <a href={role.CertificateUrl} rel="noopener noreferrer" target="_blank">
                    <span className="link-chip">{t("Certificate of Appreciation")}</span>
                  </a>
                </div>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal>
        <div className="card">
          <h3 className="card-title">Journals Served ({ScholarService.JournalsServed.length})</h3>
          <p className="chart-sub">
            {t("The venues where peer reviews were completed for editors — grouped by publisher.")}
          </p>
          <div className="journal-chip-row">
            {ScholarService.JournalsServed.map((journal) => (
              <a className="journal-chip"
                 href={journal.Url || "#"}
                 key={journal.Name}
                 rel="noopener noreferrer"
                 target="_blank"
              >
                <strong>{journal.Name}</strong>
                <span>{journal.Publisher}</span>
              </a>
            ))}
          </div>
        </div>
      </Reveal>

      {/* The full ranking table. */}
      <h2 className="result-group-label" id="the1000-rankings">{t("The1000 Rankings")}</h2>
      <Reveal>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
            <tr>
              <th>{t("Research Topic")}</th>
              <th>{t("Window")}</th>
              <th>{t("World Rank")}</th>
              <th>{t("National Rank")}</th>
              <th>{t("Percentile")}</th>
              <th>{t("Impact")}</th>
              <th>{t("D-Index")}</th>
              <th>{t("H-Index")}</th>
              <th>{t("Certificate")}</th>
            </tr>
            </thead>
            <tbody>
            {ScholarRankings.Rows.map((row) => (
              <tr key={row.Topic}>
                <td style={{ fontWeight: 600 }}>
                  <a
                      href={"https://scholar.google.com/scholar?q=" + encodeURIComponent('"Hossam Magdy Balaha" ' + row.Topic)}
                      rel="noopener noreferrer"
                      target="_blank"
                      title={t("Search this topic on Google Scholar")}
                  >{row.Topic}</a>
                </td>
                <td>{row.Window}</td>
                <td>{row.WorldRank}</td>
                <td>{row.NationalRank}</td>
                <td>{row.Percentile}</td>
                <td>{row.ImpactScore}</td>
                <td>{row.DIndex}</td>
                <td>{row.HIndex}</td>
                <td>
                  {row.CertificateUrl ? (
                    <a
                        href={row.CertificateUrl.startsWith("http") ? row.CertificateUrl : "../" + row.CertificateUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                    >{t("Download")}</a>
                  ) : "—"}
                </td>
              </tr>
            ))}
            </tbody>
          </table>
        </div>
      </Reveal>
    </div>
  );
}
