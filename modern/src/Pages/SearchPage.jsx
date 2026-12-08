// The Search page: typo-tolerant fuzzy results across every dataset in
// the CV, powered by the same Fuse index the command palette uses — with
// the matched words highlighted inside every result.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { EntryCard } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { SearchFuse } from "@/Data/SearchIndex";

import { useLang } from "@/Data/LanguageContext";

// Wrap every case-insensitive occurrence of the needle in a <mark> so the
// searched word reads as a highlighter stroke through the result text.
function Highlight({ Query, Text }) {
  // Render plain text when there is nothing to highlight.
  const haystack = String(Text || "");
  const needle = String(Query || "").trim();
  if (!needle) {
    return <>{haystack}</>;
  }
  // Split on every case-insensitive occurrence, keeping the separators.
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = haystack.split(new RegExp("(" + escaped + ")", "ig"));
  return (
    <>
      {parts.map((part, index) => (
        part.toLowerCase() === needle.toLowerCase()
          ? <mark className="search-hit" key={index}>{part}</mark>
          : <span key={index}>{part}</span>
      ))}
    </>
  );
}

// Export the Search page component.
export default function SearchPage() {
  const { t } = useLang();
  // The recent searches (latest first, capped at six), persisted in
  // localStorage so returning visitors find their last queries.
  const [recent, setRecent] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("cv-recent-searches") || "[]");
    } catch {
      return [];
    }
  });

  // Record a query that produced hits.
  const RecordRecent = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return;
    }
    setRecent((current) => {
      const next = [trimmed].concat(current.filter((item) => item !== trimmed)).slice(0, 6);
      window.localStorage.setItem("cv-recent-searches", JSON.stringify(next));
      return next;
    });
  };
  // Read the ?q= query parameter from the hash URL; the chips rewrite it.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const SetQueryParam = (value) => {
    setSearchParams(value.trim() ? { q: value.trim() } : {});
  };

  // Run the fuzzy search once per query and group the results by type.
  const groups = useMemo(() => {
    const needle = query.trim();
    if (!needle) {
      return [];
    }
    const results = SearchFuse.search(needle, { limit: 60 }).map((match) => ({
      // Fuse scores are distance-like (lower is better); convert to a
      // 0-100 match-quality percent for the result bars.
      ...match.item,
      Quality: Math.max(0, Math.min(100, Math.round(100 - match.score * 10))),
    }));
    // Group the results by their type label, preserving corpus order.
    const map = new Map();
    for (const item of results) {
      const list = map.get(item.Type) || [];
      list.push(item);
      map.set(item.Type, list);
    }
    return Array.from(map.entries()).map(([label, entries]) => ({ Entries: entries, Label: label }));
  }, [query]);

  // Count the total hits across groups.
  const totalHits = groups.reduce((sum, group) => sum + group.Entries.length, 0);

  // Remember every query that found something.
  useEffect(() => {
    if (query.trim() && totalHits > 0) {
      const timer = window.setTimeout(() => RecordRecent(query), 800);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [query, totalHits]);

  // Render the grouped results (or the empty state).
  return (
    <div>
      <Seo Description="Search across every publication, project, certification, and award in the online CV of Hossam Magdy Balaha." Title="Search"/>
      <header className="page-header">
        <h1 className="page-title">{t("Search Results")}</h1>
        <p className="page-subtitle">
          {query ? ("“" + query + "” — " + totalHits + " " + t("results")) : t("Enter a query in the search box above, or press Ctrl+K for the command palette.")}
        </p>
      </header>

      {/* The recent searches (shown before a query is typed). */}
      {!query.trim() && recent.length ? (
        <div className="recent-searches">
          <span className="recent-searches-label">{t("Recent searches")}</span>
          {recent.map((item) => (
            <button
                className="recent-chip"
                key={item}
                onClick={() => SetQueryParam(item)}
                type="button"
            >{item}</button>
          ))}
        </div>
      ) : null}

      {/* Nothing found. */}
      {query && totalHits === 0 ? (
        <div className="search-empty">
          {t("No results for")} “{query}”. {t("Try keywords like a journal name.")}
        </div>
      ) : null}

      {/* The grouped, fuzzy result cards — the searched words are
          highlighted in every title and subtitle. */}
      {groups.map((group) => (
        <section key={group.Label}>
          <h2 className="result-group-label" id={"results-" + String(group.Label).toLowerCase().replace(/[^a-z0-9]+/g, "-")}>{group.Label} ({group.Entries.length})</h2>
          {group.Entries.map((item, index) => (
            <Reveal delay={Math.min(index, 5) * 40} key={group.Label + item.Label}>
              <Link className="result-card-link" to={item.Anchor ? (item.Route || "/") + "#" + item.Anchor : (item.Route || "/")}>
                <EntryCard
                    Meta={item.Type}
                    Title={<Highlight Query={query} Text={item.Label}/>}
                    Venue={<Highlight Query={query} Text={item.Subtitle}/>}
                >
                  <span aria-hidden="true" className="match-quality"
                        title={t("Match quality: ") + item.Quality + "%"}>
                    <span className="match-quality-bar">
                      <span className="match-quality-fill" style={{ width: item.Quality + "%" }}/>
                    </span>
                    <span className="match-quality-value">{item.Quality}%</span>
                  </span>
                </EntryCard>
              </Link>
            </Reveal>
          ))}
        </section>
      ))}
    </div>
  );
}
