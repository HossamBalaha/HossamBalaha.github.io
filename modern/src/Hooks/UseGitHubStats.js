// Live GitHub repository stats hook for the modern CV app.
//
// Ports the classic view's project badges: for every GitHub repository
// linked from the projects data, the hook fetches the star and fork counts
// from the GitHub REST API and caches them in localStorage for 24 hours so
// repeat visits never re-hit the API. Failures degrade silently — the
// badges simply stay hidden.
import { useEffect, useState } from "react";

// The localStorage cache key.
const CacheKey = "cv-modern-gh-stats";
// How long the cached stats stay fresh (24 hours, in milliseconds).
const CacheTtl = 24 * 60 * 60 * 1000;

// Extract "owner/repo" from a GitHub repository URL.
function ParseRepo(url) {
  const match = String(url || "").match(/^https:\/\/github\.com\/([^/]+\/[^/#?]+)/);
  return match ? match[1] : "";
}

// Read the stats cache (an object with a __time freshness stamp).
function ReadCache() {
  try {
    const cache = JSON.parse(window.localStorage.getItem(CacheKey) || "{}");
    return Number.isFinite(cache.__time) && Date.now() - cache.__time < CacheTtl ? cache : {};
  } catch {
    return {};
  }
}

// Export the GitHub stats hook used by the projects page.
export function UseGitHubStats(RepoUrls) {
  // Hold the per-repo stats map.
  const [stats, setStats] = useState({});

  // Fetch (or restore) the stats for the given repository URLs.
  useEffect(() => {
    // Collect the unique owner/repo names.
    const repos = Array.from(new Set((RepoUrls || []).map(ParseRepo).filter(Boolean)));
    if (!repos.length) {
      setStats({});
      return undefined;
    }

    // Serve everything from a fresh cache without hitting the network.
    const cache = ReadCache();
    const fresh = repos.filter((repo) => cache[repo]);
    if (fresh.length === repos.length) {
      setStats(Object.fromEntries(repos.map((repo) => [repo, cache[repo]])));
      return undefined;
    }

    // Fetch only the repositories missing from the cache.
    let cancelled = false;
    (async () => {
      const results = await Promise.all(
        repos
          .filter((repo) => !cache[repo])
          .map(async (repo) => {
            try {
              const response = await fetch("https://api.github.com/repos/" + repo, {
                headers: { Accept: "application/vnd.github+json" },
              });
              if (!response.ok) {
                return [repo, null];
              }
              const data = await response.json();
              return [repo, { Stars: data.stargazers_count, Forks: data.forks_count }];
            } catch {
              return [repo, null];
            }
          }),
      );
      if (cancelled) {
        return;
      }
      // Merge the fetched stats into the cache and persist it.
      const nextCache = { ...cache, __time: Date.now() };
      let changed = false;
      for (const [repo, stat] of results) {
        if (stat) {
          nextCache[repo] = stat;
          changed = true;
        }
      }
      if (changed) {
        try {
          window.localStorage.setItem(CacheKey, JSON.stringify(nextCache));
        } catch {
          // A full storage quota must never break the page.
        }
      }
      const merged = {};
      for (const repo of repos) {
        merged[repo] = nextCache[repo] || null;
      }
      setStats(merged);
    })();

    return () => {
      cancelled = true;
    };
  }, [RepoUrls]);

  // Expose the per-repo stats map.
  return stats;
}
