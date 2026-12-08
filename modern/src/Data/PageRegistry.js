// The page registry: every route's page component behind an explicit,
// trackable loader.
//
// React Router 6.30 wraps <Link> navigation in a transition, which
// suppresses Suspense fallbacks while a lazily loaded page chunk streams
// in — the visitor sees the old page (or a blank beat) with no signal that
// anything is loading. The registry fixes that: each route element renders
// through RouteShell, which shows the page skeleton as its own content
// until the chunk has arrived, then mounts the page. Because the skeleton
// is ordinary first-render output (not a Suspense fallback), it appears
// immediately on every first visit, transition or not.
//
// PreloadPage exists so the sidebar and the bottom tabs can prefetch a
// route on hover/focus — by the time the click lands, the page is usually
// ready and no skeleton is needed at all.

// The registry entries: path -> { Component, Load, Loaded, Promise }.
const Registry = {
  "/awards": { Component: null, Load: () => import("@/Pages/AwardsPage"), Loaded: false, Promise: null },
  "/biography": { Component: null, Load: () => import("@/Pages/BiographyPage"), Loaded: false, Promise: null },
  "/books": { Component: null, Load: () => import("@/Pages/BooksPage"), Loaded: false, Promise: null },
  "/certifications": { Component: null, Load: () => import("@/Pages/CertificationsPage"), Loaded: false, Promise: null },
  "/contact": { Component: null, Load: () => import("@/Pages/ContactPage"), Loaded: false, Promise: null },
  "/editorial": { Component: null, Load: () => import("@/Pages/EditorialPage"), Loaded: false, Promise: null },
  "/experience": { Component: null, Load: () => import("@/Pages/ExperiencePage"), Loaded: false, Promise: null },
  "/export": { Component: null, Load: () => import("@/Pages/ExportPage"), Loaded: false, Promise: null },
  "*": { Component: null, Load: () => import("@/Pages/NotFoundPage"), Loaded: false, Promise: null },
  "/projects": { Component: null, Load: () => import("@/Pages/ProjectsPage"), Loaded: false, Promise: null },
  "/publications": { Component: null, Load: () => import("@/Pages/PublicationsPage"), Loaded: false, Promise: null },
  "/rankings": { Component: null, Load: () => import("@/Pages/RankingsPage"), Loaded: false, Promise: null },
  "/analytics": { Component: null, Load: () => import("@/Pages/AnalyticsPage"), Loaded: false, Promise: null },
  "/search": { Component: null, Load: () => import("@/Pages/SearchPage"), Loaded: false, Promise: null },
  "/accessibility": { Component: null, Load: () => import("@/Pages/AccessibilityPage"), Loaded: false, Promise: null },
  "/skills": { Component: null, Load: () => import("@/Pages/SkillsPage"), Loaded: false, Promise: null },
  "/talks": { Component: null, Load: () => import("@/Pages/TalksPage"), Loaded: false, Promise: null },
};

// Start (or reuse) the load for one route path. Resolves once the page's
// chunk is imported and its component stored; unknown paths resolve
// immediately (the overview is bundled eagerly and needs no registry).
export function PreloadPage(path) {
  const entry = Registry[path] || Registry["*"];
  if (entry.Loaded) {
    return Promise.resolve(true);
  }
  if (!entry.Promise) {
    entry.Promise = entry.Load().then((module) => {
      entry.Component = module.default;
      entry.Loaded = true;
      return true;
    });
  }
  return entry.Promise;
}

// Whether a route's chunk has already arrived.
export function IsPageReady(path) {
  const entry = Registry[path] || Registry["*"];
  return !entry || entry.Loaded;
}
