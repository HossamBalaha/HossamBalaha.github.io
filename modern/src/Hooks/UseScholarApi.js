// The live scholar-API hook: pulls the author's verified metrics from the
// OpenAlex and Semantic Scholar public APIs (the two research indexes with
// open, CORS-enabled endpoints — Web of Science and Scopus expose no open
// author APIs). Identifiers come from the shared Profile data (the ORCID
// link and the Semantic Scholar profile link), so the hook stays
// data-driven. Responses cache in sessionStorage with a 6-hour TTL so
// revisits never re-hit the APIs.
import { useEffect, useState } from "react";

import { BookChapters, ConferencePapers, Papers, Profile } from "@/Data/DataIndex";

const CacheKey = "cv-scholar-api";
const TtlMs = 6 * 60 * 60 * 1000;

// Read a still-fresh cache entry, if any.
function ReadCache() {
  try {
    const cached = JSON.parse(window.sessionStorage.getItem(CacheKey) || "null");
    if (cached && Number.isFinite(cached.Time) && Date.now() - cached.Time < TtlMs) {
      return cached;
    }
  } catch {
    return null;
  }
  return null;
}

// Resolve the author identifiers from the shared profile links.
function ReadIds() {
  const socials = Profile.Socials || [];
  const orcidLink = socials.find((item) => /orcid\.org\//.test(item.Url || ""));
  const orcidMatch = orcidLink ? String(orcidLink.Url).match(/\d{4}-\d{4}-\d{4}-\d{4}/) : null;
  const s2Link = socials.find((item) => /semanticscholar\.org\/author\//.test(item.Url || ""));
  const s2Match = s2Link ? String(s2Link.Url).match(/\/(\d+)(?:$|\/)/) : null;
  return {
    OpenAlex: orcidMatch ? orcidMatch[0] : "",
    Semantic: s2Match ? s2Match[1] : "",
  };
}

// The OpenAlex politeness parameter: the profile's real email moves the
// calls into OpenAlex's polite pool (their documented best practice) and
// away from the shared-IP daily budget.
const PoliteEmail = "hmbala01@louisville.edu";

// Fetch one URL as JSON, nulling out failures.
async function FetchJson(url) {
  try {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch {
    return null;
  }
}

// Normalize a title for cross-index matching (case, punctuation, and
// spacing differences disappear).
function NormalizeTitle(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

// Build the works inventory from the full works list: the per-year
// histogram, the open-access split, the top venues, the top co-authors,
// the latest work, and the per-title citation and work-id maps.
function BuildWorksInventory(results) {
  const byYear = new Map();
  const venues = new Map();
  const coAuthors = new Map();
  const citedByTitle = {};
  const workIdByTitle = {};
  let oaCount = 0;
  let latest = null;
  for (const work of results) {
    const year = work.publication_year;
    if (Number.isFinite(year)) {
      byYear.set(year, (byYear.get(year) || 0) + 1);
      if (!latest || year > latest.Year) {
        latest = { Title: work.title, Year: year };
      }
    }
    if (work.open_access && work.open_access.is_oa) {
      oaCount += 1;
    }
    const venue = work.primary_location && work.primary_location.source && work.primary_location.source.display_name;
    if (venue) {
      venues.set(venue, (venues.get(venue) || 0) + 1);
    }
    // OpenAlex authorships: each carries one author object (with
    // display_name), plus institutions — a flat list, not nested
    // authors arrays.
    for (const authorship of work.authorships || []) {
      const name = String((authorship.author && authorship.author.display_name) || "").trim();
      const lowered = name.toLowerCase();
      if (!name || lowered.includes("balaha")) {
        continue;
      }
      coAuthors.set(name, (coAuthors.get(name) || 0) + 1);
    }
    citedByTitle[NormalizeTitle(work.title)] = work.cited_by_count;
    // The work's OpenAlex id (e.g. "W7225194446") feeds the export's
    // per-paper citation badge link, exactly like the classic view's
    // badges (https://openalex.org/W...).
    if (work.id) {
      workIdByTitle[NormalizeTitle(work.title)] = String(work.id).split("/").filter(Boolean).pop();
    }
  }
  return {
    ByOa: [
      { Label: "OpenAccess", Value: oaCount },
      { Label: "Closed", Value: Math.max(0, results.length - oaCount) },
    ],
    ByYear: Array.from(byYear.entries()).map(([Year, Count]) => ({ Count, Year })).sort((a, b) => a.Year - b.Year),
    CitedByTitle: citedByTitle,
    WorkIdByTitle: workIdByTitle,
    CoAuthors: Array.from(coAuthors.entries())
      .map(([Label, Value]) => ({ Label, Value }))
      .sort((a, b) => b.Value - a.Value)
      .slice(0, 8),
    Latest: latest,
    Venues: Array.from(venues.entries())
      .map(([Label, Value]) => ({ Label, Value }))
      .sort((a, b) => b.Value - a.Value)
      .slice(0, 8),
  };
}

// The CV's own DOI list — the exact set of publications Crossref is
// asked about (far more precise than a name search).
function ReadDois() {
  const dois = new Set();
  for (const group of [Papers, ConferencePapers, BookChapters]) {
    for (const entry of group) {
      for (const link of entry.Links || []) {
        const match = String(link.Url || "").match(/doi\.org\/(10\.[^\s]+?)(?:[?#]|$)/);
        if (match) {
          dois.add(match[1].replace(/\/$/, ""));
        }
      }
    }
  }
  return Array.from(dois);
}

// Build the Crossref summary: the works-by-type histogram and the total
// citation count over the matched DOIs.
function BuildCrossref(items) {
  const types = new Map();
  let citedBy = 0;
  for (const item of items) {
    const type = String(item.type || "other").replace(/-/g, " ");
    types.set(type, (types.get(type) || 0) + 1);
    citedBy += item["is-referenced-by-count"] || 0;
  }
  return {
    ByType: Array.from(types.entries()).map(([Label, Value]) => ({ Label, Value })).sort((a, b) => b.Value - a.Value),
    CitedBy: citedBy,
    Works: items.length,
  };
}

// Build the PubMed histogram from the esummary pubdates.
function BuildPubmed(result, ids) {
  const byYear = new Map();
  for (const id of ids) {
    const summary = result[id] || {};
    const year = parseInt(String(summary.pubdate || "").slice(0, 4), 10);
    if (Number.isFinite(year) && year > 1900) {
      byYear.set(year, (byYear.get(year) || 0) + 1);
    }
  }
  return {
    ByYear: Array.from(byYear.entries()).map(([Year, Count]) => ({ Count, Year })).sort((a, b) => a.Year - b.Year),
    Works: ids.length,
  };
}

// Export the live scholar-API hook used by the analytics page.
export function UseScholarApi() {
  const cached = ReadCache();
  const [data, setData] = useState(cached ? cached.Data : null);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    if (cached) {
      return undefined;
    }
    let cancelled = false;
    (async () => {
      const ids = ReadIds();
      if (!ids.OpenAlex && !ids.Semantic) {
        if (!cancelled) {
          setLoading(false);
        }
        return;
      }
      // OpenAlex author by ORCID: counts, index summary, and the per-year
      // counts in one call (the current API carries h-index under
      // summary_stats and the yearly rows under counts_by_year).
      const openalex = ids.OpenAlex
        ? await FetchJson("https://api.openalex.org/authors/orcid:" + ids.OpenAlex + "?mailto=" + PoliteEmail)
        : null;
      // The most-cited works: the works endpoint filters by the resolved
      // author id (the ORCID filter no longer applies on works).
      const authorId = openalex && openalex.id ? String(openalex.id).split("/").filter(Boolean).pop() : "";
      const works = authorId
        ? await FetchJson("https://api.openalex.org/works?filter=author.id:" + authorId + "&sort=cited_by_count:desc&per_page=8&select=title,cited_by_count,publication_year&mailto=" + PoliteEmail)
        : null;
      // Semantic Scholar author: the second index, for cross-checking.
      const semantic = ids.Semantic
        ? await FetchJson("https://api.semanticscholar.org/graph/v1/author/" + ids.Semantic + "?fields=hIndex,citationCount,paperCount,name")
        : null;
      // The works inventory: the full indexed works list in one call —
      // it feeds the per-year histogram, the open-access split, the top
      // venues, the co-authors, the latest work, and the per-title
      // citation chips on the Publications page.
      const inventory = authorId
        ? await FetchJson("https://api.openalex.org/works?filter=author.id:" + authorId + "&sort=publication_year:desc&per_page=200&select=title,publication_year,cited_by_count,open_access,primary_location,authorships,id&mailto=" + PoliteEmail)
        : null;
      // Crossref: the CV's own DOIs, batched (the filter ORs repeated
      // doi: clauses) — the works-by-type histogram and the total
      // citation count. The batches run serialized with a pause and one
      // retry each: a burst of parallel filter queries can trip a 429,
      // and one dropped batch would silently undercount the works.
      const dois = ReadDois();
      let crossref = null;
      for (let i = 0; i < dois.length; i += 60) {
        const batch = dois.slice(i, i + 60);
        const batchUrl = "https://api.crossref.org/works?filter=" + batch.map((doi) => "doi:" + doi).join(",") + "&rows=200&select=type,is-referenced-by-count&mailto=" + PoliteEmail;
        let response = await FetchJson(batchUrl);
        if (!response || !Array.isArray(response.message.items)) {
          await new Promise((resolve) => window.setTimeout(resolve, 1200));
          response = await FetchJson(batchUrl);
        }
        if (!response || !Array.isArray(response.message.items)) {
          continue;
        }
        crossref = crossref || { items: [] };
        crossref.items = crossref.items.concat(response.message.items);
        if (i + 60 < dois.length) {
          await new Promise((resolve) => window.setTimeout(resolve, 600));
        }
      }
      // PubMed: the author's indexed papers through NCBI E-utilities
      // (esearch for the IDs, esummary for the years).
      let pubmed = null;
      const pubmedSearch = await FetchJson("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=Balaha%20HM%5BAuthor%5D&retmax=1000&retmode=json");
      const pubmedIds = pubmedSearch && pubmedSearch.esearchresult && Array.isArray(pubmedSearch.esearchresult.idlist) ? pubmedSearch.esearchresult.idlist : [];
      if (pubmedIds.length) {
        const summaries = await FetchJson("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=" + pubmedIds.slice(0, 200).join(",") + "&retmode=json");
        if (summaries && summaries.result) {
          pubmed = summaries.result;
        }
      }
      if (cancelled) {
        return;
      }
      const payload = {
        OpenAlex: openalex ? {
          CitedBy: openalex.cited_by_count,
          HIndex: openalex.summary_stats && openalex.summary_stats.h_index,
          Works: openalex.works_count,
        } : null,
        CitationsByYear: openalex && Array.isArray(openalex.counts_by_year)
          ? openalex.counts_by_year
              .filter((row) => row.cited_by_count > 0)
              .map((row) => ({ Count: row.cited_by_count, Year: row.year }))
          : null,
        TopWorks: works && Array.isArray(works.results)
          ? works.results.map((work) => ({
            Cited: work.cited_by_count,
            Short: String(work.title || "").replace(/\s+/g, " ").trim(),
            Title: work.title,
            Year: work.publication_year,
          }))
          : null,
        Semantic: semantic ? {
          CitedBy: semantic.citationCount,
          HIndex: semantic.hIndex,
          Papers: semantic.paperCount,
        } : null,
        WorksInventory: inventory && Array.isArray(inventory.results) && inventory.results.length
          ? BuildWorksInventory(inventory.results)
          : null,
        Crossref: crossref && crossref.items.length ? BuildCrossref(crossref.items) : null,
        PubMed: pubmed ? BuildPubmed(pubmed, pubmedIds) : null,
        FetchedAt: new Date().toISOString(),
      };
      if (!payload.OpenAlex && !payload.Semantic) {
        // Both indexes unreachable — nothing to show.
        setLoading(false);
        return;
      }
      try {
        window.sessionStorage.setItem(CacheKey, JSON.stringify({ Data: payload, Time: Date.now() }));
      } catch {
        // Caching is best-effort.
      }
      if (!cancelled) {
        setData(payload);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cached]);

  return { Data: data, Loading: loading };
}
