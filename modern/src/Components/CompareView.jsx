// The compare view: pick any two publications and read them side by
// side — year, venue, type, DOI links, and the keywords they share or
// differ on. It lives on the Publications page.
import { FaBalanceScale, FaExternalLinkAlt } from "react-icons/fa";

import { ExtractYear } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Mine the meaningful keywords from a publication title.
function Keywords(title) {
  const stop = new Set(["a", "an", "and", "for", "in", "of", "on", "the", "to", "with", "via", "using", "from", "based", "toward", "towards", "its"]);
  return String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stop.has(word));
}

// Render the two publication picks and their side-by-side comparison.
export default function CompareView({ A, B, Entries, OnAChange, OnBChange }) {
  const { t } = useLang();
  // Resolve both selected entries by title.
  const entryA = Entries.find((entry) => entry.Title === A) || null;
  const entryB = Entries.find((entry) => entry.Title === B) || null;

  // The keywords each entry carries, and the set they share.
  const wordsA = entryA ? Keywords(entryA.Title) : [];
  const wordsB = entryB ? Keywords(entryB.Title) : [];
  const shared = entryA && entryB ? wordsA.filter((word) => wordsB.includes(word)) : [];

  // Render one comparison cell.
  const Cell = ({ Entry, Words }) => (
    <div className="compare-cell">
      <h4 className="compare-title">{Entry ? Entry.Title : "Pick a publication"}</h4>
      <dl className="compare-rows">
        <div>
          <dt>Year</dt>
          <dd>{Entry ? (ExtractYear(Entry.Time) || "—") : "—"}</dd>
        </div>
        <div>
          <dt>{t("Venue")}</dt>
          <dd>{Entry ? Entry.Venue : "—"}</dd>
        </div>
        <div>
          <dt>{t("Publication")}</dt>
          <dd>{Entry ? Entry.Group : "—"}</dd>
        </div>
        <div>
          <dt>{t("Links")}</dt>
          <dd>
            {Entry && (Entry.Links || []).length
              ? Entry.Links.map((link) => (
                  <a href={link.Url} key={link.Url} rel="noopener noreferrer" target="_blank">
                    <span className="link-chip">{link.Label}</span>
                  </a>
                ))
              : "—"}
          </dd>
        </div>
        <div>
          <dt>{t("Keywords")}</dt>
          <dd className="compare-keywords">
            {Entry
              ? Words.map((word) => (
                  <span className={"interest-pill" + (shared.includes(word) ? " keyword-shared" : "")} key={word}>{word}</span>
                ))
              : "—"}
          </dd>
        </div>
      </dl>
    </div>
  );

  // Render the two selects and the comparison grid.
  return (
    <section aria-label={t("Compare two publications")} className="card compare-card">
      <div className="compare-picks">
        <span aria-hidden="true" className="xp-icon"><FaBalanceScale/></span>
        <select
            aria-label={t("First publication…")}
            className="filter-select"
            onChange={(event) => OnAChange(event.target.value)}
            value={A}
        >
          <option value="">{t("First publication…")}</option>
          {Entries.map((entry) => (
            <option key={entry.Title} value={entry.Title}>{entry.Title.slice(0, 90)}</option>
          ))}
        </select>
        <span aria-hidden="true" className="compare-vs">vs</span>
        <select
            aria-label={t("Second publication…")}
            className="filter-select"
            onChange={(event) => OnBChange(event.target.value)}
            value={B}
        >
          <option value="">{t("Second publication…")}</option>
          {Entries.map((entry) => (
            <option key={entry.Title} value={entry.Title}>{entry.Title.slice(0, 90)}</option>
          ))}
        </select>
        {shared.length ? (
          <span className="compare-shared-count">{shared.length} shared keywords</span>
        ) : null}
      </div>
      {entryA || entryB ? (
        <div className="compare-grid">
          <Cell Entry={entryA} Words={wordsA}/>
          <Cell Entry={entryB} Words={wordsB}/>
        </div>
      ) : (
        <p className="cite-snippet">
          {t("Pick any two publications — journal article, conference paper, or book chapter — to")}
          {t("compare their years, venues, and topic keywords side by side. Shared keywords are")}
          highlighted <FaExternalLinkAlt aria-hidden="true" className="compare-hint-icon"/> {t("in the accent color.")}
        </p>
      )}
    </section>
  );
}
