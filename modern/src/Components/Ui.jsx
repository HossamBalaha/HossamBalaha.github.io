// Shared presentational components used across the CV app pages.
import { FaCalendarAlt, FaExternalLinkAlt } from "react-icons/fa";

import FileActions from "@/Components/FileActions";
import { useLang } from "@/Data/LanguageContext";
import { UseCountUp } from "@/Hooks/UseCountUp";

// Detect whether a URL points at a document file the built-in viewer can
// embed (the local certificate mirror or any direct PDF/image URL).
export function IsDocumentFile(url) {
  return /\.(pdf|jpe?g|png|webp|gif)(\?|$)/i.test(String(url || ""));
}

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

// A generic entry card: title, venue/org, time, meta, bullets, an optional
// image, links, and children. Links may be plain anchors (Url) or viewer
// buttons (OnClick) — the pages decide which files open in the built-in
// document viewer. Each link's AriaLabel and DisplayText from the shared
// data are preserved in the chip's accessible name and tooltip.
export function EntryCard({ Bullets, Children, children, Image, ImageAlt, Links, Meta, MetaSeparated, Time, Title, Venue }) {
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
        {Meta ? <span style={MetaSeparated ? { whiteSpace: "pre-line" } : undefined}>{Meta}</span> : null}
      </div>
      {Bullets && Bullets.length ? (
        <ul className="entry-bullets">
          {Bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      ) : null}
      {extra}
      {Image ? (
        <div className="entry-image-wrap">
          <img alt={ImageAlt || ""} className="entry-image" loading="lazy" src={Image}/>
        </div>
      ) : null}
      {Links && Links.length ? (
        <div className="link-row">
          {Links.map((link, index) => {
            // The accessible name: the label plus the classic display text
            // when it differs (e.g., "Certification: Open or Download").
            const display = link.DisplayText && link.DisplayText !== link.Label
              ? (/^(https?:)?\/\//i.test(link.DisplayText) ? link.DisplayText : link.Label + ": " + link.DisplayText)
              : link.Label;
            const name = link.AriaLabel || display || link.Label || "Open";
            const key = (link.Url || "link") + "-" + index;
            // A viewer link (OnClick, no Url) renders as the redesigned
            // file action cluster: an open pill with the file-type icon and
            // format badge, plus quick download and new-tab icon buttons.
            if (link.OnClick && !link.Url) {
              return (
                <FileActions
                    AriaLabel={name}
                    key={key}
                    Label={link.Label}
                    OnOpen={link.OnClick}
                    Url={link.FileUrl || ""}
                />
              );
            }
            return (
              <a
                  aria-label={name}
                  href={link.Url}
                  key={key}
                  rel="noopener noreferrer"
                  target="_blank"
                  title={display || link.Label}
              >
                <span className="link-chip">
                  <FaExternalLinkAlt aria-hidden="true" size={10}/> {link.Label}
                </span>
              </a>
            );
          })}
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
