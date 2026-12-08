// The Publications page: journal articles, conference papers, and book
// chapters behind tabs with keyword and year filtering — shown as cards
// or as a sortable, filterable data table with CSV export.
import { useEffect, useMemo, useState } from "react";
import { FaDice, FaFileExport, FaLightbulb, FaListUl, FaQuoteRight, FaStar, FaTable } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";

import { EntryCard, FilterBar, PageHeader, TabRow } from "@/Components/Ui";
import { toast } from "sonner";

import { BuildBibTeXEntry, BuildAPA, PublicationSlug } from "@/Utils/Exports";
import CompareView from "@/Components/CompareView";
import FeaturedPublications from "@/Components/FeaturedPublications";
import { CoAuthorNetwork, PublicationMap } from "@/Components/PublicationMap";
import PublicationTable from "@/Components/PublicationTable";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { CollectYears, ExtractYear, FilterByQuery, Patents, PublicationGroups } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

import { UseScholarApi } from "@/Hooks/UseScholarApi";

// Estimate a typical reading time from the document type — an honest
// type-based estimate (the shared data carries no page counts).
function ReadMinutes(groupLabel) {
  if (/journal/i.test(groupLabel)) {
    return 20;
  }
  if (/conference/i.test(groupLabel)) {
    return 15;
  }
  if (/chapter/i.test(groupLabel)) {
    return 25;
  }
  return 15;
}

// Export the Publications page component.
export default function PublicationsPage() {
  const { t } = useLang();
  // Read the route so deep-linked publication anchors can flash their card.
  const location = useLocation();
  // Hold the active tab, the keyword filter, the year filter, and the view mode.
  const [activeKey, setActiveKey] = useState(PublicationGroups[0].Key);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [view, setView] = useState("cards");
  // The two titles picked for the side-by-side compare view.
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");
  // Starred publications (bookmarks), persisted by title in localStorage.
  const [starredOnly, setStarredOnly] = useState(false);
  const [starred, setStarred] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("cv-starred-pubs") || "[]");
    } catch {
      return [];
    }
  });

  // Persist the starred set on every change.
  useEffect(() => {
    window.localStorage.setItem("cv-starred-pubs", JSON.stringify(starred));
  }, [starred]);

  // The currently flashed random pick (the Surprise me button).
  const [surpriseId, setSurpriseId] = useState("");

  // Deep-link flash: when the route carries #pub-<slug> (from the random
  // paper picker, the export explorer, or a copied link), switch to the
  // tab that owns that publication, center its card, and flash it for
  // ~2 seconds, then settle back to normal.
  useEffect(() => {
    const anchor = location.hash ? location.hash.replace(/^#/, "") : "";
    if (!anchor.startsWith("pub-")) {
      return undefined;
    }
    // Find the entry and the group that owns it.
    let target = null;
    let targetGroup = null;
    for (const group of PublicationGroups) {
      const found = group.Entries.find((entry) => ("pub-" + PublicationSlug(entry.Title)) === anchor);
      if (found) {
        target = found;
        targetGroup = group;
        break;
      }
    }
    if (!target) {
      return undefined;
    }
    // Clear any filters, leave the table view, and land on the owning
    // tab so the card is visible.
    setQuery("");
    setYear("");
    setView("cards");
    setActiveKey(targetGroup.Key);
    // Flash the card, center it after the deep-link bridge settles, and
    // clear the highlight after roughly two seconds.
    setSurpriseId(target.Title);
    const focusTimer = window.setTimeout(() => {
      const element = document.getElementById(anchor);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 420);
    const clearTimer = window.setTimeout(() => setSurpriseId(""), 2200);
    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(clearTimer);
    };
  }, [location.hash]);

  // The live OpenAlex citation counts (session-cached from Analytics).
  const live = UseScholarApi();
  const liveCitations = live.Data && live.Data.WorksInventory
    ? live.Data.WorksInventory.CitedByTitle
    : null;

  // Browse one publication from anywhere on the page: navigate to this
  // same route carrying the entry's anchor so the deep-link flash lands
  // on its card (the random-paper browse behavior).
  function NavigateToPublication(entry) {
    window.location.hash = "#/publications#pub-" + PublicationSlug(entry.Title);
  }

  // Toggle one title in the starred set.
  const ToggleStar = (title) => {
    setStarred((current) => (
      current.includes(title) ? current.filter((item) => item !== title) : [...current, title]
    ));
  };

  // Resolve the currently selected group.
  const activeGroup = PublicationGroups.find((group) => group.Key === activeKey) || PublicationGroups[0];
  // Every publication across the groups, tagged with its group label —
  // the compare view can pair any two of them.
  const allEntries = useMemo(
    () => PublicationGroups.flatMap((group) => group.Entries.map((entry) => ({ ...entry, Group: group.Label.replace(/s$/, "") }))),
    [],
  );

  // Derive the year list and the filtered entries for the active group.
  const years = useMemo(() => CollectYears(activeGroup.Entries), [activeGroup]);
  const filtered = useMemo(() => {
    // The starred-only pass applies before the year filter.
    // Filter by keyword first, then by the selected year (when any).
    const byQuery = FilterByQuery(activeGroup.Entries, query);
    const byStar = starredOnly ? byQuery.filter((entry) => starred.includes(entry.Title)) : byQuery;
    return year ? byStar.filter((entry) => ExtractYear(entry.Time) === year) : byStar;
  }, [activeGroup, query, starred, starredOnly, year]);

  // Render the page with its tabs and the filtered card list.
  return (
    <div>
      <Seo
          Description={"The full publication list of Hossam Magdy Balaha: " + activeGroup.Entries.length + " " + activeGroup.Label.toLowerCase() + " in peer-reviewed venues, with DOIs, filters, and export tools."}
          Title="Publications"
      />
      <PageHeader
          Subtitle="Peer-reviewed journal articles, conference papers, and book chapters."
          Title="Publications"
      />

      {/* The featured publications carousel: the classic's top five by
          live citation counts, each card browsing straight to its entry.
          Like the classic, only journal articles and conference papers
          enter the ranking pool (book chapters never did). */}
      <FeaturedPublications
          Citations={liveCitations}
          Entries={allEntries.filter((entry) => entry.Group !== "Book Chapter")}
          Loading={live.Loading}
          OnBrowse={(entry) => NavigateToPublication(entry)}
      />

      {/* The dataset tabs with their live counts. */}
      <TabRow
          ActiveKey={activeKey}
          OnSelect={(key) => {
            setActiveKey(key);
            setYear("");
          }}
          Tabs={PublicationGroups.map((group) => ({ Count: group.Entries.length, Key: group.Key, Label: group.Label }))}
      />

      <h2 className="result-group-label" id="browse-publications">{t("Browse Publications")}</h2>

      {/* View mode toggle: cards or the sortable table. */}
      <div className="view-toggle" role="group" aria-label={t("Choose the publications view")}>
        <button
            aria-pressed={view === "cards"}
            className={"view-toggle-btn" + (view === "cards" ? " active" : "")}
            onClick={() => setView("cards")}
            type="button"
        >
          <FaListUl aria-hidden="true"/> {t("Cards")}
        </button>
        <button
            aria-pressed={view === "table"}
            className={"view-toggle-btn" + (view === "table" ? " active" : "")}
            onClick={() => setView("table")}
            type="button"
        >
          <FaTable aria-hidden="true"/> {t("Table")}
        </button>
      </div>

      {view === "table" ? (
        /* The sortable data table for the active group. */
        <PublicationTable Entries={activeGroup.Entries} TypeLabel={activeGroup.Label.replace(/s$/, "")}/>
      ) : (
        <>
          {/* Keyword and year filters. */}
          <div className="pub-filter-row">
            <FilterBar
                Count={filtered.length}
                OnQueryChange={setQuery}
                OnYearChange={setYear}
                Query={query}
                Year={year}
                Years={years}
            />
            <button
                aria-pressed={starredOnly}
                className={"starred-toggle" + (starredOnly ? " active" : "")}
                onClick={() => setStarredOnly((current) => !current)}
                title={t("Show only the starred publications")}
                type="button"
            >
              <FaStar aria-hidden="true"/> {starred.length}
            </button>
            <button
                className="starred-toggle surprise-btn"
                onClick={() => {
                  // Pick a random entry from the filtered list and
                  // flash it for a beat — a light discovery nudge.
                  if (!filtered.length) {
                    return;
                  }
                  const pick = filtered[Math.floor(Math.random() * filtered.length)];
                  setSurpriseId(pick.Title);
                  window.requestAnimationFrame(() => {
                    const element = document.getElementById("pub-" + PublicationSlug(pick.Title));
                    if (element) {
                      element.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                  });
                  window.setTimeout(() => setSurpriseId(""), 1800);
                }}
                title={t("Surprise me")}
                type="button"
            >
              <FaDice aria-hidden="true"/> {t("Surprise me")}
            </button>
          </div>

          {/* The filtered publication cards, each with a read-time chip. */}
          {filtered.map((entry, index) => (
            <Reveal delay={Math.min(index, 6) * 40} key={entry.Title}>
              <div className={"entry-anchor" + (entry.Title === surpriseId ? " surprise-flash" : "")} id={"pub-" + PublicationSlug(entry.Title)}>
                <EntryCard Links={entry.Links} Time={entry.Time} Title={entry.Title} Venue={entry.Venue}>
                <span
                    className="read-time-chip"
                    title={t("Estimated from the ") + activeGroup.Label.replace(/s$/, "") + t(" document type; page counts are not in the shared data.")}
                >
                  ≈ {ReadMinutes(activeGroup.Label)} {t("min read (est.)")}
                </span>
                {liveCitations && Number.isFinite(liveCitations[String(entry.Title).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()]) ? (
                  <span className="read-time-chip live-cited-chip" title="OpenAlex">
                    <span aria-hidden="true" className="live-dot"/> {liveCitations[String(entry.Title).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()].toLocaleString("en-US")} {t("citations")}
                  </span>
                ) : null}
                <span className="entry-actions">
                  <button
                      aria-label={starred.includes(entry.Title) ? t("Starred — click to unstar") : t("Star this publication")}
                      aria-pressed={starred.includes(entry.Title)}
                      className={"entry-star" + (starred.includes(entry.Title) ? " active" : "")}
                      onClick={() => ToggleStar(entry.Title)}
                      title={starred.includes(entry.Title) ? t("Starred — click to unstar") : t("Star this publication")}
                      type="button"
                  >
                    <FaStar aria-hidden="true"/>
                  </button>
                  <button
                      aria-label={t("Copy as BibTeX")}
                      className="entry-copy-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(BuildBibTeXEntry(entry, activeGroup.Label.replace(/s$/, "")))
                          .then(() => toast.success("BibTeX copied to the clipboard."))
                          .catch(() => toast.error("The clipboard is unavailable."));
                      }}
                      title={t("Copy as BibTeX")}
                      type="button"
                  >
                    <FaFileExport aria-hidden="true"/> BibTeX
                  </button>
                  <button
                      aria-label={t("Copy as APA")}
                      className="entry-copy-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(BuildAPA(entry))
                          .then(() => toast.success("APA citation copied."))
                          .catch(() => toast.error("The clipboard is unavailable."));
                      }}
                      title={t("Copy as APA")}
                      type="button"
                  >
                    <FaQuoteRight aria-hidden="true"/> APA
                  </button>
                </span>
              </EntryCard>
              </div>
            </Reveal>
          ))}

          {/* Empty state. */}
          {filtered.length === 0 ? <div className="search-empty">{t("No entries match the current filters.")}</div> : null}
        </>
      )}

      {/* The publication geography: the publisher-home map and the
          on-demand co-author network. */}
      <h2 className="result-group-label" id="publication-geography">{t("Publication Geography")}</h2>
      <div className="xp-grid xp-grid-two">
        <Reveal>
          <PublicationMap/>
        </Reveal>
        <Reveal>
          <CoAuthorNetwork/>
        </Reveal>
      </div>

      {/* The side-by-side compare view for any two publications. */}
      <h2 className="result-group-label" id="compare-publications">{t("Compare Publications")}</h2>
      <CompareView
          A={compareA}
          B={compareB}
          Entries={allEntries}
          OnAChange={setCompareA}
          OnBChange={setCompareB}
      />

      {/* The US patent, carried over from the classic view. */}
      <h2 className="result-group-label" id="patents">{t("Patents")}</h2>
      {Patents.map((patent) => (
        <Reveal key={patent.Title}>
          <article className="card xp-card">
            <div className="xp-head">
              <span aria-hidden="true" className="xp-icon"><FaLightbulb/></span>
              <div>
                <h3 className="xp-title">{patent.Title}</h3>
                <span className="xp-org">{patent.Type}</span>
              </div>
            </div>
            {patent.Url ? (
              <div className="link-row">
                <a href={patent.Url} rel="noopener noreferrer" target="_blank">
                  <span className="link-chip">{t("View on Google Patents")}</span>
                </a>
              </div>
            ) : null}
          </article>
        </Reveal>
      ))}

      {/* Cross-link to the export center. */}
      <p className="page-subtitle" style={{ marginTop: 18 }}>
        <Link to="/export">{t("Download these lists as BibTeX, RIS, CSV, or Word →")}</Link>
      </p>
    </div>
  );
}
