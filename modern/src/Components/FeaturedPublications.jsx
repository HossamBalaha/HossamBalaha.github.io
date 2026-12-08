// The Featured Publications carousel: the classic view's curated selection
// of high-impact papers, ranked by live citation counts (data via the
// OpenAlex author API, with a year-ranked fallback while offline). Every
// card deep-links to its publication's card on this page, which flashes
// and centers — the same browse-and-focus flow as the random paper picker.
import { useMemo, useRef } from "react";
import { FaChevronLeft, FaChevronRight, FaQuoteRight } from "react-icons/fa";

import Reveal from "@/Components/Reveal";

import { useLang } from "@/Data/LanguageContext";

// Normalize a title the same way the scholar API hook does so the live
// citation counts line up with the shared data's titles.
function NormalizeTitle(title) {
  return String(title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

// Extract the first DOI link from an entry's links.
function FindDoi(entry) {
  const link = (entry.Links || []).find((item) => (item.Url || "").includes("doi.org"));
  return link ? link.Url : "";
}

// Export the Featured Publications carousel component. Entries is every
// publication across the groups; Citations maps normalized titles to live
// counts (null while loading, empty when unreachable).
export default function FeaturedPublications({ Entries, Citations, Loading, OnBrowse }) {
  const { t } = useLang();
  // Hold the carousel row for the scroll buttons.
  const rowRef = useRef(null);

  // Rank the publications: live citations first, then year (the classic's
  // exact sort: citations desc, year desc), capped at five.
  const ranked = useMemo(() => {
    const scored = Entries.map((entry) => ({
      Citations: Citations ? (Citations[NormalizeTitle(entry.Title)] || 0) : 0,
      Entry: entry,
      Year: Number(String(entry.Time || "").match(/(19|20)\d{2}/)?.[0] || 0),
    }));
    scored.sort((a, b) => (b.Citations !== a.Citations ? b.Citations - a.Citations : b.Year - a.Year));
    return scored.slice(0, 5);
  }, [Citations, Entries]);

  // Render the classic's intro line with the data source note.
  return (
    <section aria-label={t("Featured publications")} className="featured-pubs-section">
      <h2 className="result-group-label" id="featured-publications">{t("Featured Publications")}</h2>
      <p className="featured-pubs-intro">
        {t("A curated selection of high-impact papers, ranked by citation count (data via OpenAlex).")}
      </p>
      <div className="carousel">
        <button
            aria-label={t("Scroll the featured publications back")}
            className="carousel-btn carousel-prev"
            onClick={() => rowRef.current && rowRef.current.scrollBy({ behavior: "smooth", left: -320 })}
            type="button"
        >
          <FaChevronLeft aria-hidden="true"/>
        </button>
        <div className="featured-pubs-carousel" ref={rowRef}>
          {/* The skeleton row while the live citation counts stream in. */}
          {Loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <div aria-busy="true" className="featured-pub-card skeleton" key={index} role="status">
                <div className="skeleton skeleton-line short"></div>
                <div className="skeleton skeleton-line"></div>
                <div className="skeleton skeleton-line short"></div>
              </div>
            ))
          ) : (
            ranked.map((row, index) => (
              <Reveal delay={index * 40} key={row.Entry.Title}>
                <article className="featured-pub-card">
                  <span aria-label={t("Rank") + " " + (index + 1)} className="featured-pub-rank">{index + 1}</span>
                  <button
                      className="featured-pub-title"
                      onClick={() => OnBrowse(row.Entry)}
                      title={t("Browse this publication")}
                      type="button"
                  >
                    {row.Entry.Title}
                  </button>
                  {row.Entry.Venue ? <span className="featured-pub-venue">{row.Entry.Venue}</span> : null}
                  <span className="featured-pub-meta">
                    <span className="featured-pub-citations">
                      <FaQuoteRight aria-hidden="true"/> {row.Citations.toLocaleString("en-US")} {t("citations")}
                    </span>
                    {row.Year ? <span>{row.Year}</span> : null}
                    {FindDoi(row.Entry) ? (
                      <a href={FindDoi(row.Entry)} rel="noopener noreferrer" target="_blank">DOI</a>
                    ) : null}
                  </span>
                </article>
              </Reveal>
            ))
          )}
        </div>
        <button
            aria-label={t("Scroll the featured publications forward")}
            className="carousel-btn carousel-next"
            onClick={() => rowRef.current && rowRef.current.scrollBy({ behavior: "smooth", left: 320 })}
            type="button"
        >
          <FaChevronRight aria-hidden="true"/>
        </button>
      </div>
    </section>
  );
}
