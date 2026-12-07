// Build-time SEO prerender for the modern CV app.
//
// Runs right after `vite build` (see the "build" npm script) and injects a
// static, fully crawlable HTML snapshot of the whole CV into
// dist/modern/index.html inside #root:
//
//   - crawlers (and AI assistants) that never execute JavaScript see the
//     complete profile, publications, projects, skills, and contact data;
//   - visitors without JavaScript get a readable CV instead of a blank
//     page;
//   - regular visitors get a flash of real content before React mounts
//     and replaces it with the live app.
//
// The snapshot component is loaded through Vite's SSR module runner so
// JSX, the @/ alias, and the shared JSON data all resolve exactly like
// in the browser build.

import { createServer } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Resolve the app root (this script lives in modern/scripts/).
const appDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const indexPath = path.resolve(appDir, "../dist/modern/index.html");

// Start Vite in middleware mode (no listening server) and load the
// snapshot module through the SSR pipeline. Dependency scanning is
// disabled: SSR module loading externalizes node_modules on its own, and
// the scanner would race with the immediate close below.
const vite = await createServer({
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true },
  root: appDir,
  server: { middlewareMode: true },
});
try {
  const module = await vite.ssrLoadModule("/src/Seo/SeoSnapshot.jsx");
  const html = renderToStaticMarkup(React.createElement(module.default));
  const document = await readFile(indexPath, "utf8");

  // Replace the empty #root element (its source form contains only the
  // placeholder comment, so the non-greedy match is unambiguous).
  const rootPattern = /<div id="root">[\s\S]*?<\/div>/;
  if (!rootPattern.test(document)) {
    console.error("PrerenderSeo: the #root mount point was not found in dist/modern/index.html.");
    process.exit(1);
  }
  const updated = document.replace(
    rootPattern,
    '<div id="root"><!-- pr:snapshot:start -->' + html + "<!-- pr:snapshot:end --></div>",
  );
  await writeFile(indexPath, updated, "utf8");

  // Report the result for the build log.
  const links = (html.match(/<a /g) || []).length;
  console.log("PrerenderSeo: injected a " + Math.round(html.length / 1024) + " KB crawlable snapshot (" + links + " links) into dist/modern/index.html.");
} finally {
  await vite.close();
}
