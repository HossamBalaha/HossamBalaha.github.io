// The Editorial & Review page: the scholarly service record — reviewing
// and editor tasks and certificates — in one dedicated tab: the service
// stats, the editorial appointments (with their certificate-of-appreciation
// files), the journals served (grouped by publisher), the editorial and
// research-ethics training certificates (copied from the shared
// certifications data), the verification note, and a live analytics section
// like the projects and publications pages.
import { useMemo, useState } from "react";

import { FaPenNib } from "react-icons/fa";

import CertificateViewerModal, { ResolveCertificateUrl } from "@/Components/CertificateViewerModal";
import FileActions from "@/Components/FileActions";
import { EntryCard, IsDocumentFile, PageHeader, StatGrid } from "@/Components/Ui";
import PageAnalytics from "@/Components/PageAnalytics";
import Reveal from "@/Components/Reveal";
import RichText from "@/Utils/RichText";
import Seo from "@/Components/Seo";
import { Certifications, ScholarService } from "@/Data/DataIndex";
import { PublicationSlug } from "@/Utils/Exports";

import { useLang } from "@/Data/LanguageContext";

// The issuers whose certificates belong to the editorial and research
// ethics training record (the Discover Oncology editorial series and the
// CITI Program research-ethics courses).
const EditorialIssuers = ["Discover Oncology", "CITI Program"];

// Whether one certification belongs to the editorial & review record.
function IsEditorialCertificate(entry) {
  const issuer = String(entry.Issuer || "");
  return EditorialIssuers.some((name) => issuer.includes(name));
}

// Pull the four-digit year out of a certification's date text.
function YearOf(entry) {
  const text = [(entry.TimeBlocks || []).map((block) => block.Text).join(" "), entry.Time || ""].join(" ");
  const match = text.match(/(19|20)\d{2}/);
  return match ? match[0] : "";
}

// The stable anchor id for one training certificate.
function EditorialCertId(entry) {
  return "editorial-cert-" + PublicationSlug(entry.Title);
}

// Export the Editorial & Review page component.
export default function EditorialPage() {
  const { t } = useLang();
  // Hold the certificate currently open in the viewer modal.
  const [viewerCert, setViewerCert] = useState(null);

  // The editorial and research-ethics training certificates, copied from
  // the shared certifications data (the same record the Certifications
  // page browses — curated here for the editorial tab).
  const editorialCertificates = useMemo(() => Certifications.filter(IsEditorialCertificate), []);

  // The page analytics datasets, computed live from the shared data.
  const analytics = useMemo(() => {
    // The journals served grouped by publisher.
    const publisherMap = new Map();
    for (const journal of ScholarService.JournalsServed) {
      const publisher = journal.Publisher || "Other";
      publisherMap.set(publisher, (publisherMap.get(publisher) || 0) + 1);
    }
    const byPublisher = Array.from(publisherMap.entries())
      .map(([Label, Journals]) => ({ Journals, Label }))
      .sort((a, b) => b.Journals - a.Journals);
    // The training certificates by issuer series.
    const issuerMap = new Map();
    for (const entry of editorialCertificates) {
      const issuer = String(entry.Issuer || "").split(" (")[0];
      issuerMap.set(issuer, (issuerMap.get(issuer) || 0) + 1);
    }
    const byIssuer = Array.from(issuerMap.entries())
      .map(([Label, Certificates]) => ({ Certificates, Label }))
      .sort((a, b) => b.Certificates - a.Certificates);
    // The training certificates by completion year.
    const yearMap = new Map();
    for (const entry of editorialCertificates) {
      const year = YearOf(entry);
      if (year) {
        yearMap.set(year, (yearMap.get(year) || 0) + 1);
      }
    }
    const byYear = Array.from(yearMap.entries())
      .map(([Label, Certificates]) => ({ Certificates, Label }))
      .sort((a, b) => Number(a.Label) - Number(b.Label));
    let running = 0;
    const cumulative = byYear.map((row) => {
      running += row.Certificates;
      return { ...row, Cumulative: running };
    });
    // The stat strip.
    const statsRow = [
      { Value: String(ScholarService.EditorialRoles.length), Label: "Editorial Appointments" },
      { Value: String(ScholarService.JournalsServed.length), Label: "Journals Served" },
      { Value: String(publisherMap.size), Label: "Distinct Publishers" },
      { Value: String(editorialCertificates.length), Label: "Training Certificates" },
    ];
    return { statsRow, byPublisher, byIssuer, byYear, cumulative };
  }, [editorialCertificates]);

  // The chart cards for the editorial analytics section.
  const analyticsCharts = [
    {
      Id: "journals-by-publisher",
      Type: "hbar",
      Title: "Journals Served by Publisher",
      Note: "Peer review venues grouped by their publishing house.",
      Data: analytics.byPublisher,
      XKey: "Label",
      Series: [{ Key: "Journals", Name: "Journals" }],
    },
    {
      Id: "publisher-mix",
      Type: "donut",
      Title: "Publisher Mix of Review Venues",
      Note: "The share of the served journals per publisher.",
      Data: analytics.byPublisher.map((row) => ({ Label: row.Label, Value: row.Journals })),
      XKey: "Label",
      Series: [{ Key: "Value", Name: "Journals" }],
    },
    {
      Id: "editorial-training-by-issuer",
      Type: "bar",
      Title: "Editorial Training by Issuer",
      Note: "Editorial (Discover Oncology) and research-ethics (CITI) certificates per issuing series.",
      Data: analytics.byIssuer,
      XKey: "Label",
      Series: [{ Key: "Certificates", Name: "Certificates" }],
    },
    {
      Id: "editorial-training-cumulative",
      Type: "line",
      Title: "Cumulative Editorial Training",
      Note: "The running total of editorial and ethics training certificates over the years.",
      Data: analytics.cumulative,
      XKey: "Label",
      Series: [{ Key: "Cumulative", Name: "Cumulative total" }],
    },
  ];

  // Render one training certificate card (the same shape as the
  // Certifications page's cards, so both tabs read alike).
  function RenderTrainingCertificate(entry) {
    const links = [];
    for (const block of entry.TimeBlocks || []) {
      if (block.Url) {
        const url = ResolveCertificateUrl(block.Url);
        const leadIn = String(block.Text || "").replace(/:\s*$/, "").trim();
        const label = leadIn || block.LinkLabel || t("View Certificate");
        if (IsDocumentFile(url)) {
          links.push({ FileUrl: url, Label: label });
        } else {
          links.push({ Label: label, Url: url });
        }
      }
    }
    const metaParts = (entry.TimeBlocks || [])
      .filter((block) => !block.Url)
      .map((block) => block.Text)
      .join(" • ");
    const viewerLinks = links.filter((link) => link.FileUrl);
    const plainLinks = links.filter((link) => link.Url);
    return (
      <div className="entry-anchor" id={EditorialCertId(entry)}>
        <EntryCard
            Links={plainLinks}
            Meta={metaParts || entry.Time || null}
            Title={entry.Title}
            Venue={entry.Issuer}
        >
          {viewerLinks.length ? (
            <div className="link-row cert-viewer-row">
              {viewerLinks.map((link) => (
                <FileActions
                    AriaLabel={link.Label + " — " + entry.Issuer}
                    Compact
                    key={link.Label}
                    Label={link.Label}
                    OnOpen={() => setViewerCert({ Issuer: entry.Issuer, Meta: link.Label, Title: entry.Title, Url: link.FileUrl })}
                    Url={link.FileUrl}
                />
              ))}
            </div>
          ) : null}
        </EntryCard>
      </div>
    );
  }

  // Render the page.
  return (
    <div>
      <Seo
          Description={"Editorial and peer-review service of Hossam Magdy Balaha: " + ScholarService.EditorialRoles.length + " editorial appointments, " + ScholarService.JournalsServed.length + " journals served, 1K+ reviews completed, and the editorial training certificates from Springer Nature and the CITI Program."}
          Title="Editorial & Review"
      />
      <PageHeader
          Subtitle="Editorial appointments, peer-review service, and the editorial training record."
          Title="Editorial & Review"
      />

      {/* The service summary strip (the classic Scholarly Service stats). */}
      <h2 className="result-group-label" id="service-summary">{t("Service Summary")}</h2>
      <StatGrid Stats={ScholarService.Stats}/>
      <StatGrid Stats={analytics.statsRow}/>

      {/* The editorial appointments: the reviewing and editor tasks with
          their full details and certificate files. */}
      <h2 className="result-group-label" id="editorial-appointments">{t("Editorial Appointments")}</h2>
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
              {/* The classic's full certificate lines: the recognition
                  text followed by the compact file action cluster on its
                  own line, which opens the built-in certificate viewer
                  for the PDF. */}
              {(role.Links || []).map((link, linkIndex) => (
                <p className="xp-desc cert-link-line" key={link.Url || linkIndex}>
                  <RichText Text={link.Label}/>
                  {" "}
                  {IsDocumentFile(ResolveCertificateUrl(link.Url)) ? (
                    <FileActions
                        Compact
                        Label={link.DisplayText || t("Open or Download")}
                        OnOpen={() => setViewerCert({ Issuer: role.Org, Meta: role.Time, Title: role.Title + " — Certificate of Appreciation", Url: ResolveCertificateUrl(link.Url) })}
                        Url={ResolveCertificateUrl(link.Url)}
                    />
                  ) : (
                    <a href={link.Url} rel="noopener noreferrer" target="_blank">{link.DisplayText || link.Url}</a>
                  )}
                </p>
              ))}
              {/* The certificate shortcut when only the URL is present. */}
              {!((role.Links || []).length) && role.CertificateUrl ? (
                <div className="link-row">
                  <FileActions
                      Compact
                      Label={t("Certificate of Appreciation")}
                      OnOpen={() => setViewerCert({ Issuer: role.Org, Meta: role.Time, Title: role.Title + " — Certificate of Appreciation", Url: ResolveCertificateUrl(role.CertificateUrl) })}
                      Url={ResolveCertificateUrl(role.CertificateUrl)}
                  />
                </div>
              ) : null}
            </article>
          </Reveal>
        ))}
      </div>

      {/* The journals served: the peer-review venues grouped by publisher. */}
      <h2 className="result-group-label" id="journals-served">{t("Journals Served")} ({ScholarService.JournalsServed.length})</h2>
      <Reveal>
        <div className="card">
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
          {/* The classic's closing note: the review history verification
              services with their profile links. */}
          {ScholarService.Verification ? (
            <p className="page-footnote service-verification">
              <FaPenNib aria-hidden="true"/> {ScholarService.Verification.Text}{" "}
              {(ScholarService.Verification.Links || []).map((link, index) => (
                <span key={link.Url}>
                  {index > 0 ? " · " : ""}
                  <a href={link.Url} rel="noopener noreferrer" target="_blank">{link.Label}</a>
                </span>
              ))}
            </p>
          ) : null}
        </div>
      </Reveal>

      {/* The editorial and research-ethics training certificates: the
          reviewing and editor training record copied from the shared
          certifications data, with the built-in viewer. */}
      <h2 className="result-group-label" id="editorial-certificates">
        {t("Editorial & Review Certificates")} ({editorialCertificates.length})
      </h2>
      {editorialCertificates.map((entry, index) => (
        <Reveal delay={Math.min(index, 6) * 40} key={entry.Title}>
          {RenderTrainingCertificate(entry)}
        </Reveal>
      ))}

      {/* The page analytics: the editorial record at a glance, computed
          live from the shared data like the projects and publications
          pages. */}
      <PageAnalytics
          Charts={analyticsCharts}
          Id="editorial-analytics"
          Note="Every figure below is computed live from the shared CV data."
          Stats={analytics.statsRow}
          Title="Editorial & Review Analytics"
      />

      {/* The certificate viewer modal for any certificate file. */}
      <CertificateViewerModal Certificate={viewerCert} OnClose={() => setViewerCert(null)}/>
    </div>
  );
}
