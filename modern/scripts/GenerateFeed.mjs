// Generates the machine feeds from the shared data JSONs at build time:
// rss.xml and feed.json with the latest publications, so subscribers and
// scripts can follow new outputs. Deterministic: same data, same feeds.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dataDir = join(root, "..", "data");
const publicDir = join(root, "public");

// Load and sort the publications by year, newest first.
const papers = JSON.parse(readFileSync(join(dataDir, "Papers.json"), "utf8"));
const conference = JSON.parse(readFileSync(join(dataDir, "ConferencePapers.json"), "utf8"));
const chapters = JSON.parse(readFileSync(join(dataDir, "BookChapters.json"), "utf8"));
const year = (entry) => Number(String(entry.Time || "").match(/(19|20)\d{2}/)?.[0] || 0);
const all = [...papers, ...conference, ...chapters].sort((a, b) => year(b) - year(a));

const siteUrl = "https://hossambalaha.github.io";
const updated = new Date().toISOString();

// The latest 25 outputs as feed items.
const items = all.slice(0, 25).map((entry) => {
  const doi = (entry.Links || []).find((link) => /doi\.org/i.test(link.Url));
  const link = doi ? doi.Url : siteUrl + "/modern/#/publications";
  return {
    Date: new Date(String(year(entry)) + "-12-31").toISOString(),
    Description: entry.Venue,
    Link: link,
    Title: entry.Title,
  };
});

// Build the RSS 2.0 document.
const rss =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n' +
  "  <channel>\n" +
  "    <title>Hossam Magdy Balaha — Publications Feed</title>\n" +
  "    <link>" + siteUrl + "/modern/#/publications</link>\n" +
  "    <description>The latest publications, conference papers, and book chapters of Hossam Magdy Balaha.</description>\n" +
  "    <language>en-us</language>\n" +
  "    <lastBuildDate>" + updated + "</lastBuildDate>\n" +
  '    <atom:link href="' + siteUrl + '/modern/rss.xml" rel="self" type="application/rss+xml"/>\n' +
  items.map((item) =>
    "    <item>\n" +
    "      <title>" + escapeXml(item.Title) + "</title>\n" +
    "      <link>" + escapeXml(item.Link) + "</link>\n" +
    "      <description>" + escapeXml(item.Description) + "</description>\n" +
    "      <pubDate>" + item.Date + "</pubDate>\n" +
    "      <guid>" + escapeXml(item.Link) + "</guid>\n" +
    "    </item>",
  ).join("\n") + "\n" +
  "  </channel>\n" +
  "</rss>\n";

// Escape the XML-special characters.
function escapeXml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Build the JSON feed.
const feed = {
  Author: "Hossam Magdy Balaha",
  Description: "The latest publications, conference papers, and book chapters of Hossam Magdy Balaha.",
  HomePage: siteUrl + "/modern/#/publications",
  Items: items.map((item) => ({ Date: item.Date, Description: item.Description, Link: item.Link, Title: item.Title })),
  Title: "Hossam Magdy Balaha — Publications Feed",
  Updated: updated,
  Version: "https://jsonfeed.org/version/1.1",
};

writeFileSync(join(publicDir, "rss.xml"), rss, "utf8");
writeFileSync(join(publicDir, "feed.json"), JSON.stringify(feed, null, 2) + "\n", "utf8");
console.log("GenerateFeed: wrote public/rss.xml and public/feed.json (" + items.length + " items)");
