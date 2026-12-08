// The Projects page: repositories, datasets, and packages with keyword
// and category filtering plus live GitHub star/fork badges, the classic
// view's desktop/web/mobile applications, and the freelance record.
import { useMemo, useRef, useState } from "react";
import { FaBriefcase, FaChevronLeft, FaChevronRight, FaCodeBranch, FaLaptopCode, FaRegStar } from "react-icons/fa";

import { UseAnchorFlash } from "@/Hooks/UseAnchorFlash";
import { PublicationSlug } from "@/Utils/Exports";

import { EntryCard, FilterBar, PageHeader } from "@/Components/Ui";
import PageAnalytics from "@/Components/PageAnalytics";
import Reveal from "@/Components/Reveal";
import RichText from "@/Utils/RichText";
import Seo from "@/Components/Seo";
import { Applications, FilterByQuery, Freelance, Projects } from "@/Data/DataIndex";
import { UseGitHubStats } from "@/Hooks/UseGitHubStats";

import { useLang } from "@/Data/LanguageContext";

// Extract "owner/repo" from a GitHub repository URL.
function ParseRepo(url) {
  const match = String(url || "").match(/^https:\/\/github\.com\/([^/]+\/[^/#?]+)/);
  return match ? match[1] : "";
}

// A small live badge for one repository's GitHub stats.
function GitHubBadge({ Repo }) {
  // Render nothing without a resolvable repository.
  if (!Repo) {
    return null;
  }
  return (
    <span className="gh-badge" title={Repo + " on GitHub"}>
      <FaRegStar aria-hidden="true"/> {Repo.Stars} <FaCodeBranch aria-hidden="true"/> {Repo.Forks}
    </span>
  );
}

// Export the Projects page component.
export default function ProjectsPage() {
  const { t } = useLang();
  // Hold the live keyword and category filters.
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  // Hold the carousel row for the applications section.
  const appsRowRef = useRef(null);

  // Deep-link flash: a picked search result (#proj-<slug>) clears the
  // filters so its card is visible, then centers and flashes the card.
  UseAnchorFlash(["proj"], () => {
    setQuery("");
    setCategory("");
  });

  // Derive the category list from the project badges, once.
  const categories = useMemo(() => {
    // The distinct badge texts define the categories, sorted alphabetically.
    const set = new Set();
    for (const project of Projects) {
      const label = project.Badge ? project.Badge.Text : "";
      if (label) {
        set.add(label);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, []);

  // Filter the project list by the keyword and the category.
  const filtered = useMemo(() => {
    // Apply the category filter first, then the free-text query.
    let list = Projects;
    if (category) {
      list = list.filter((project) => project.Badge && project.Badge.Text === category);
    }
    return FilterByQuery(list, query);
  }, [category, query]);

  // Collect every GitHub repository URL once for the stats hook.
  const repoUrls = useMemo(
    () => Projects.flatMap((project) => (project.Links || []).map((link) => link.Url)),
    [],
  );
  const stats = UseGitHubStats(repoUrls);

  // The top repositories by live GitHub stars: the projects' repos
  // ranked by the fetched stargazer counts (hidden while the stats load
  // and when the API is unreachable).
  const topRepos = useMemo(() => {
    const rows = [];
    for (const project of Projects) {
      const repoLink = (project.Links || []).find((link) => ParseRepo(link.Url));
      const repo = repoLink ? ParseRepo(repoLink.Url) : "";
      const stat = repo && stats[repo];
      if (stat && Number.isFinite(stat.Stars)) {
        rows.push({ Repo: repo, Stars: stat.Stars, Title: project.Title, Url: repoLink.Url });
      }
    }
    return rows.sort((a, b) => b.Stars - a.Stars).slice(0, 6);
  }, [stats]);
  const reposLoaded = Object.keys(stats).length > 0;

  // Derive the page analytics datasets once from the shared data.
  const analytics = useMemo(() => {
    // The stat strip totals.
    const totalTasks = Freelance.reduce((sum, row) => sum + (parseInt(row.Tasks, 10) || 0), 0);
    const bestRate = Freelance.reduce((best, row) => {
      const rate = parseFloat(String(row.SuccessRate || "").replace("%", ""));
      return Number.isFinite(rate) && rate > best ? rate : best;
    }, 0);
    const statsRow = [
      { Value: Projects.length, Label: "Projects & Datasets" },
      { Value: categories.length, Label: "Categories" },
      { Value: Applications.length, Label: "Applications" },
      { Value: totalTasks + "+", Label: "Freelance tasks delivered" },
      { Value: (bestRate ? bestRate.toFixed(2) : "0") + "%", Label: "Best freelance success rate" },
    ];
    // The projects by category donut.
    const categoryMap = new Map();
    for (const project of Projects) {
      const label = project.Badge ? project.Badge.Text : "";
      if (label) {
        categoryMap.set(label, (categoryMap.get(label) || 0) + 1);
      }
    }
    const categoryData = Array.from(categoryMap.entries())
      .map(([label, count]) => ({ Label: label, Value: count }))
      .sort((a, b) => b.Value - a.Value);
    // The freelance tasks per year and the success-rate trend.
    const freelanceData = Freelance.map((row) => ({
      Label: row.Year,
      Tasks: parseInt(row.Tasks, 10) || 0,
      Rate: parseFloat(String(row.SuccessRate || "").replace("%", "")) || 0,
    })).reverse();
    // The applications link coverage donut.
    const withLinks = Applications.filter((app) => (app.Links || []).length > 0).length;
    const appLinkData = [
      { Label: "With live links", Value: withLinks },
      { Label: "Archived / no link", Value: Applications.length - withLinks },
    ];
    return { statsRow, categoryData, freelanceData, appLinkData };
  }, [categories.length]);

  // The chart cards: the GitHub stars chart appears once the live stats land.
  const analyticsCharts = [
    {
      Id: "projects-category-mix",
      Type: "donut",
      Title: "Projects by Category",
      Note: "The repository, dataset, and package mix by project type.",
      Data: analytics.categoryData,
      XKey: "Label",
      Series: [{ Key: "Value", Name: "Projects" }],
    },
    ...(reposLoaded && topRepos.length ? [{
      Id: "projects-github-stars",
      Type: "hbar",
      Title: "Top Repositories by Live Stars",
      Note: "Live stargazer counts from the GitHub API, refreshed daily.",
      Data: topRepos.map((row) => ({ Label: row.Repo, Stars: row.Stars })),
      XKey: "Label",
      LabelWidth: 190,
      Series: [{ Key: "Stars", Name: "Stars" }],
    }] : []),
    {
      Id: "projects-freelance-tasks",
      Type: "bar",
      Title: "Freelance Tasks per Year",
      Note: "Delivered tasks and projects across the active freelance years.",
      Data: analytics.freelanceData,
      XKey: "Label",
      Series: [{ Key: "Tasks", Name: "Tasks" }],
    },
    {
      Id: "projects-freelance-rate",
      Type: "line",
      Title: "Freelance Success Rate Trend",
      Note: "The platforms' published success rates by year (percent).",
      Data: analytics.freelanceData,
      XKey: "Label",
      Series: [{ Key: "Rate", Name: "Success rate (%)" }],
    },
    {
      Id: "projects-app-links",
      Type: "donut",
      Title: "Applications with Live Links",
      Note: "How many of the built applications still expose a public link.",
      Data: analytics.appLinkData,
      XKey: "Label",
      Series: [{ Key: "Value", Name: "Applications" }],
    },
  ];

  // Render the page: the filtered project cards, the applications grid,
  // and the freelance record; every heading carries an id for the rail.
  return (
    <div>
      <Seo
          Description="Open-source projects by Hossam Magdy Balaha: Praxam (polyglot IDE), AnatoLab, AI vision pipelines, datasets, documented packages, and 20 built applications."
          Title="Projects, Codes & Datasets"
      />
      <PageHeader
          Subtitle="Repositories, datasets, packages, applications, and freelance work."
          Title="Projects, Codes & Datasets"
      />

      {/* 1. Codes & datasets with keyword and category filters. */}
            {/* The live GitHub card: the top repositories by stars. */}
      {reposLoaded && topRepos.length ? (
        <div className="card github-live-card">
          <h3 className="card-title">
            <span className="live-chip"><span aria-hidden="true" className="live-dot"/> {t("GitHub Live")}</span>
            {" "}{t("Top repositories by stars")}
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("Projects")}</th>
                  <th>{t("Repository")}</th>
                  <th>★</th>
                </tr>
              </thead>
              <tbody>
                {topRepos.map((row) => (
                  <tr key={row.Repo}>
                    <td>{row.Title}</td>
                    <td><a href={row.Url} rel="noopener noreferrer" target="_blank">{row.Repo}</a></td>
                    <td>{row.Stars.toLocaleString("en-US")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

<h2 className="result-group-label" id="codes-datasets">{t("Codes & Datasets")}</h2>
      <FilterBar
          Categories={categories}
          Category={category}
          Count={filtered.length}
          OnCategoryChange={setCategory}
          OnQueryChange={setQuery}
          Query={query}
      />
      {filtered.map((project, index) => {
        // Resolve the live stats for this project's repository link.
        const repoLink = (project.Links || []).find((link) => ParseRepo(link.Url));
        const repoName = repoLink ? ParseRepo(repoLink.Url) : "";
        // undefined = the live stats are still loading (skeleton);
        // null = no repository or the fetch settled without stats.
        const repo = repoName ? stats[repoName] : null;
        const repoLoading = Boolean(repoName) && repo === undefined;
        return (
          <Reveal delay={Math.min(index, 6) * 40} key={project.Title}>
            <div className="entry-anchor" id={"proj-" + PublicationSlug(project.Title)}>
            <EntryCard
                Links={project.Links}
                Meta={project.Badge ? project.Badge.Text : ""}
                Title={project.Title}
            >
              {project.Description ? <p className="xp-desc"><RichText Text={project.Description}/></p> : null}
              {repo ? <GitHubBadge Repo={repo}/> : null}
              {repoLoading ? (
                <span aria-busy="true" className="gh-badge gh-badge-skeleton skeleton" role="status"/>
              ) : null}
            </EntryCard>
            </div>
          </Reveal>
        );
      })}
      {filtered.length === 0 ? <div className="search-empty">{t("No projects match the filters.")}</div> : null}

      {/* 2. The classic view's desktop, web, and mobile applications. */}
      <h2 className="result-group-label" id="applications">{t("Desktop, Web & Mobile Applications")}</h2>
      <div className="carousel">
        <button
            aria-label={t("Scroll the applications carousel back")}
            className="carousel-btn carousel-prev"
            onClick={() => appsRowRef.current && appsRowRef.current.scrollBy({ behavior: "smooth", left: -320 })}
            type="button"
        >
          <FaChevronLeft aria-hidden="true"/>
        </button>
        <div className="carousel-row" ref={appsRowRef}>
          {Applications.map((app, index) => (
            <Reveal delay={Math.min(index, 6) * 40} key={app.Title}>
              <article className="card xp-card app-slide">
                <div className="xp-head">
                  <span aria-hidden="true" className="xp-icon"><FaLaptopCode/></span>
                  <div>
                    <h3 className="xp-title">{app.Title}</h3>
                    {app.Org ? <span className="xp-org">{app.Org}</span> : null}
                  </div>
                </div>
                {(app.Details || []).map((detail, detailIndex) => (
                  <p className="xp-desc" key={detailIndex}>{detail}</p>
                ))}
                {(app.Links || []).length ? (
                  <div className="link-row">
                    {app.Links.map((link) => (
                      <a href={link.Url} key={link.Url} rel="noopener noreferrer" target="_blank">
                        <span className="link-chip">{link.Label}</span>
                      </a>
                    ))}
                  </div>
                ) : null}
              </article>
            </Reveal>
          ))}
        </div>
        <button
            aria-label={t("Scroll the applications carousel forward")}
            className="carousel-btn carousel-next"
            onClick={() => appsRowRef.current && appsRowRef.current.scrollBy({ behavior: "smooth", left: 320 })}
            type="button"
        >
          <FaChevronRight aria-hidden="true"/>
        </button>
      </div>

      {/* 3. The freelance record. */}
      <h2 className="result-group-label" id="freelance">{t("Freelance Record")}</h2>
      <Reveal>
        <div className="card freelance-row">
          {Freelance.map((row) => (
            <div className="freelance-stat" key={row.Year}>
              <span className="stat-value">{row.Year}</span>
              <span className="stat-label">
                {row.Tasks ? row.Tasks + " tasks" : "Completed work"}
                {row.SuccessRate ? " · " + row.SuccessRate + " success" : ""}
              </span>
              {(row.Lines || []).map((line) => (
                <p className="freelance-line" key={line}>{line}</p>
              ))}
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal>
        <p className="page-footnote">
          <FaBriefcase aria-hidden="true"/> {t("The freelance record counts delivered tasks and projects across the active years, with the platforms' published success rates.")}
        </p>
      </Reveal>

      {/* 4. The page analytics: the state of the portfolio at a glance. */}
      <PageAnalytics
          Charts={analyticsCharts}
          Id="projects-analytics"
          Note="Every figure below is computed live from the shared CV data."
          Stats={analytics.statsRow}
          Title="Projects & Code Analytics"
      />
    </div>
  );
}
