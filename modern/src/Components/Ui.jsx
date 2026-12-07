// Shared presentational components used across the CV app pages.
import { FaCalendarAlt, FaExternalLinkAlt } from "react-icons/fa";

import { useLang } from "@/Data/LanguageContext";
import { UseCountUp } from "@/Hooks/UseCountUp";

// The page header with a gradient title and an optional subtitle.
export function PageHeader({ Subtitle, Title }) {
  // Translate the page chrome (title and subtitle) into the active
  // interface language; data-driven strings pass through untouched.
  const { t } = useLang();
  return (
    <header className="page-header">
      <h1 className="page-title">{t(Title)}</h1>
      {Subtitle ? <p className="page-subtitle">{t(Subtitle)}</p> : null}
    </header>
  );
}

// One stat card: its numeric value counts up when it scrolls into view
// (a plain pass-through for non-numeric values).
function StatCard({ label, value }) {
  const { t } = useLang();
  const count = UseCountUp(value);
  return (
    <div className="stat-card" ref={count.Ref}>
      <span className="stat-value">{count.Text}</span>
      <span className="stat-label">{t(label)}</span>
    </div>
  );
}

// The responsive statistics grid.
export function StatGrid({ Stats }) {
  return (
    <div className="stat-grid">
      {Stats.map((stat) => (
        <StatCard key={stat.Label} label={stat.Label} value={stat.Value}/>
      ))}
    </div>
  );
}

// A generic entry card: title, venue/org, time, links, and children.
export function EntryCard({ Bullets, Children, children, Links, Meta, Time, Title, Venue }) {
  // Render one timeline-style card. Children can arrive either as the
  // explicit Children prop or as JSX children (React's lowercase prop).
  const extra = Children || children;
  return (
    <article className="card card-hover entry-card">
      <h3 className="card-title">{Title}</h3>
      <div className="card-meta">
        {Venue ? <span className="meta-venue">{Venue}</span> : null}
        {Time ? (
          <span>
            <FaCalendarAlt aria-hidden="true"/> {Time}
          </span>
        ) : null}
        {Meta ? <span>{Meta}</span> : null}
      </div>
      {Bullets && Bullets.length ? (
        <ul className="entry-bullets">
          {Bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      ) : null}
      {extra}
      {Links && Links.length ? (
        <div className="link-row">
          {Links.map((link) => (
            <a
                href={link.Url}
                key={link.Url}
                rel="noopener noreferrer"
                target="_blank"
            >
              <span className="link-chip">
                <FaExternalLinkAlt aria-hidden="true" size={10}/> {link.Label}
              </span>
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}

// The filter bar: free-text filter, year select, category select, and a
// result count. The year and category selects are optional so every page
// can reuse the same control row.
export function FilterBar({ Categories, Category, Count, OnCategoryChange, OnQueryChange, OnYearChange, Query, Years, Year }) {
  const { t } = useLang();
  // Render the filter controls above a filtered list.
  return (
    <div className="filter-bar">
      <input
          aria-label="Filter by keyword"
          className="filter-input"
          onChange={(event) => OnQueryChange(event.target.value)}
          placeholder={t("Filter by keyword…")}
          type="search"
          value={Query}
      />
      {Years && Years.length > 1 ? (
        <select
            aria-label="Filter by year"
            className="filter-select"
            onChange={(event) => OnYearChange(event.target.value)}
            value={Year}
        >
          <option value="">{t("All years")}</option>
          {Years.map((year) => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
      ) : null}
      {Categories && Categories.length > 1 ? (
        <select
            aria-label="Filter by category"
            className="filter-select"
            onChange={(event) => OnCategoryChange(event.target.value)}
            value={Category}
        >
          <option value="">{t("All categories")}</option>
          {Categories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      ) : null}
      <span className="filter-count">{Count} entries</span>
    </div>
  );
}

// The tab row used to switch between grouped datasets on a page.
export function TabRow({ ActiveKey, OnSelect, Tabs }) {
  // Render one tab button per (Key, Label, Count).
  return (
    <div className="tab-row" role="tablist">
      {Tabs.map((tab) => (
        <button
            aria-selected={tab.Key === ActiveKey}
            className={"tab-button" + (tab.Key === ActiveKey ? " active" : "")}
            key={tab.Key}
            onClick={() => OnSelect(tab.Key)}
            role="tab"
            type="button"
        >
          <span>{tab.Label}</span>
          <span className="tab-count">{tab.Count}</span>
        </button>
      ))}
    </div>
  );
}
