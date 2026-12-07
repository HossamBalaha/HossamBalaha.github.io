// The Overview page: hero card with an expandable portrait, key
// statistics, highlights, featured projects, and the most recent
// publications — plus quick links into the toolbox.
import { useMemo, useState } from "react";
import { FaAward, FaBell, FaBook, FaDownload, FaExpand, FaFileAlt, FaQuoteRight, FaTools, FaTrophy } from "react-icons/fa";
import { Link } from "react-router-dom";

import Lightbox from "@/Components/Lightbox";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { EntryCard, StatGrid } from "@/Components/Ui";
import { BookChapters, CareerCertifications, Certifications, ConferencePapers, ConferenceTalks, ExtractYear, FeaturedProjectTitles, Papers, Profile, Projects, ScholarStats } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

import { UseScholarApi } from "@/Hooks/UseScholarApi";

import { CopyToClipboard } from "@/Utils/Exports";

// Export the Overview page component.
export default function OverviewPage() {
  // The live OpenAlex payload (session-cached from Analytics).
  const live = UseScholarApi();
  // The copy-feedback flag for the metrics line button.
  const [metricsCopied, setMetricsCopied] = useState(false);
  const { t } = useLang();
  // Hold whether the portrait lightbox is open.
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Curate the headline statistics from the shared data files.
  const headlineStats = [
    { Label: "Citations", Value: ScholarStats.Citations },
    { Label: "H-Index", Value: ScholarStats.HIndex },
    { Label: "i10-Index", Value: ScholarStats.I10Index },
    { Label: "Publications", Value: String(Papers.length + ConferencePapers.length + BookChapters.length) },
  ];

  // Pick the flagship projects promoted on the overview.
  const featuredProjects = FeaturedProjectTitles
    .map((title) => Projects.find((project) => project.Title === title))
    .filter(Boolean);

  // Show the three most recent journal papers.
  const recentPapers = Papers.slice(0, 3);

  // The latest-activity feed: newest papers, talks, and certifications,
  // newest first, capped at six items.
  const latest = useMemo(() => {
    const items = [];
    for (const paper of Papers) {
      items.push({ Kind: "paper", Route: "/publications", Sub: paper.Venue, Title: paper.Title, Year: ExtractYear(paper.Time) });
    }
    for (const talk of ConferenceTalks) {
      items.push({ Kind: "talk", Route: "/talks", Sub: talk.Venue, Title: talk.Title, Year: ExtractYear(talk.Time) });
    }
    for (const cert of [...Certifications, ...CareerCertifications]) {
      items.push({ Kind: "cert", Route: "/certifications", Sub: cert.Issuer || "Certification", Title: cert.Title, Year: ExtractYear(cert.Time) });
    }
    return items
      .filter((item) => item.Year)
      .sort((a, b) => b.Year - a.Year)
      .slice(0, 6);
  }, []);

  // Render the overview layout.
  return (
    <div>
      <Seo
          Description="Hossam Magdy Balaha — Ph.D. Candidate and Graduate Teaching Assistant in Bioengineering at the University of Louisville; AI researcher in medical imaging with 3,000+ citations and 130+ publications."
          Title="Online CV"
      />

      {/* Hero: avatar, name, roles, and tag chips. */}
      <section className="hero" id="overview-hero">
        <div className="hero-inner">
          <span className="hero-avatar-wrap">
            <img alt="Portrait of Hossam Magdy Balaha" className="hero-avatar" src="avatar.jpg"/>
            <button
                aria-label={t("View the full portrait")}
                className="hero-avatar-zoom"
                onClick={() => setLightboxOpen(true)}
                type="button"
            >
              <FaExpand aria-hidden="true" size={11}/>
            </button>
          </span>
          <div>
            <h1 className="hero-name">Hossam Magdy Balaha</h1>
            <p className="hero-title">{Profile.Headline}</p>
            <p className="hero-secondary">{Profile.SecondaryHeadline}</p>
            <div className="hero-tags">
              <span className="hero-tag">{t("AI Researcher")}</span>
              <span className="hero-tag">{t("Medical Imaging")}</span>
              <span className="hero-tag">{t("Full-Stack Engineer")}</span>
              <span className="hero-tag">{t("Educator")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* The live latest-work banner: OpenAlex's newest indexed work
          with a LIVE chip (hidden when the API is unreachable). */}
      {live.Data && live.Data.WorksInventory && live.Data.WorksInventory.Latest ? (
        <Reveal>
          <div className="card live-latest-card">
            <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
            <div>
              <h3 className="card-title">{t("Latest indexed work")}</h3>
              <p className="xp-desc">{live.Data.WorksInventory.Latest.Title} · {live.Data.WorksInventory.Latest.Year} · OpenAlex</p>
            </div>
          </div>
        </Reveal>
      ) : null}

      {/* The latest-activity feed: the six most recent items across the
          whole record (papers, talks, certifications) — one glance at
          what is newest. */}
      <h2 className="result-group-label" id="latest-updates"><FaBell aria-hidden="true"/> {t("Latest Updates")}</h2>
      <div className="latest-feed">
        {latest.map((item, index) => (
          <Reveal delay={index * 40} key={item.Title}>
            <Link className="latest-item" to={item.Route}>
              <span aria-hidden="true" className={"latest-dot latest-" + item.Kind}/>
              <span className="latest-body">
                <span className="latest-title">{item.Title}</span>
                <span className="latest-sub">{item.Sub}</span>
              </span>
              <span className="latest-year">{item.Year}</span>
            </Link>
          </Reveal>
        ))}
      </div>

      {/* Key statistics from Google Scholar, with a one-click copy of the
          whole metrics line (the scholar header line). */}
      <StatGrid Stats={headlineStats}/>
      <div className="copy-metrics-row">
        <button
            className="starred-toggle"
            onClick={() => {
              CopyToClipboard(ScholarStats.HeaderLine).then((ok) => {
                setMetricsCopied(ok);
                window.setTimeout(() => setMetricsCopied(false), 1500);
              });
            }}
            type="button"
        >
          {metricsCopied ? t("Copied!") : t("Copy metrics line")}
        </button>
      </div>

      {/* Highlights strip. */}
      <div className="stat-grid" id="highlights">
        <div className="stat-card">
          <span className="stat-value"><FaTrophy aria-hidden="true"/></span>
          <span className="stat-label">{t("Top 2% Scientists Globally (2025 & 2026, Stanford/Elsevier)")}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value"><FaAward aria-hidden="true"/></span>
          <span className="stat-label">{t("UofL Student Champion (2025–2026)")}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value"><FaQuoteRight aria-hidden="true"/></span>
          <span className="stat-label">{t("Top-1000 Scholar — Top 0.47% in AI in Cancer Detection")}</span>
        </div>
      </div>

      {/* Toolbox quick links. */}
      <div className="stat-grid" id="toolbox-links">
        <Link className="stat-card stat-card-link" to="/skills">
          <span className="stat-value"><FaTools aria-hidden="true"/></span>
          <span className="stat-label">{t("Explore the skills & tools toolbox")}</span>
        </Link>
        <Link className="stat-card stat-card-link" to="/export">
          <span className="stat-value"><FaDownload aria-hidden="true"/></span>
          <span className="stat-label">{t("Download the CV (Word, BibTeX, RIS, CSV, JSON)")}</span>
        </Link>
      </div>

      {/* Featured projects promoted from the Codes & Datasets list. */}
      <h2 className="result-group-label" id="featured-projects">{t("Featured Projects")}</h2>
      {featuredProjects.map((project, index) => (
        <Reveal delay={index * 60} key={project.Title}>
          <EntryCard
              Links={project.Links}
              Meta={project.Badge ? project.Badge.Text : ""}
              Title={project.Title}
          />
        </Reveal>
      ))}
      <p className="page-subtitle">
        <Link to="/projects">View all {Projects.length} projects, datasets, and packages →</Link>
      </p>

      {/* The latest journal articles. */}
      <h2 className="result-group-label" id="latest-articles"><FaBook aria-hidden="true"/> {t("Latest Journal Articles")}</h2>
      {recentPapers.map((paper, index) => (
        <Reveal delay={index * 60} key={paper.Title}>
          <EntryCard Links={paper.Links} Time={paper.Time} Title={paper.Title} Venue={paper.Venue}/>
        </Reveal>
      ))}
      <p className="page-subtitle">
        <Link to="/publications">
          <FaFileAlt aria-hidden="true"/> Browse all {Papers.length} journal articles, {ConferencePapers.length} conference papers, and {BookChapters.length} book chapters →
        </Link>
      </p>

      {/* The full-portrait lightbox. */}
      <Lightbox
          Alt="Portrait of Hossam Magdy Balaha"
          OnClose={() => setLightboxOpen(false)}
          Open={lightboxOpen}
          Src="avatar.jpg"
      />
    </div>
  );
}
