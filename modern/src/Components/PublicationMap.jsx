// The publication geography: a world map of where the outputs are
// published (publisher home cities, derived from the venue strings) and
// a co-author network loaded on demand from the Crossref API.
//
// The map is honest about what it shows: dots sit on the publishers'
// headquarters cities, sized by how many of the CV's outputs ran there.
// The network is real data when the visitor clicks load: every fetched
// DOI returns its author list on api.crossref.org.
import { useMemo, useState } from "react";
import { FaGlobeAmericas, FaProjectDiagram } from "react-icons/fa";

import { BookChapters, ConferencePapers, Papers } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// The publisher home cities: name keyword -> {city, label, lat, lon}.
const Homes = [
  { Key: "ieee", City: "New York, USA", Lat: 40.71, Lon: -74.01 },
  { Key: "mdpi", City: "Basel, Switzerland", Lat: 47.56, Lon: 7.59 },
  { Key: "elsevier", City: "Amsterdam, Netherlands", Lat: 52.37, Lon: 4.9 },
  { Key: "springer", City: "Berlin, Germany", Lat: 52.52, Lon: 13.4 },
  { Key: "nature", City: "London, UK", Lat: 51.51, Lon: -0.13 },
  { Key: "taylor", City: "London, UK", Lat: 51.51, Lon: -0.13 },
  { Key: "frontiers", City: "Lausanne, Switzerland", Lat: 46.52, Lon: 6.63 },
  { Key: "wiley", City: "Hoboken, USA", Lat: 40.74, Lon: -74.03 },
  { Key: "hindawi", City: "London, UK", Lat: 51.51, Lon: -0.13 },
  { Key: "peerj", City: "Corte Madera, USA", Lat: 37.94, Lon: -122.53 },
  { Key: "iop", City: "Bristol, UK", Lat: 51.45, Lon: -2.59 },
  { Key: "acm", City: "New York, USA", Lat: 40.71, Lon: -74.01 },
];

// Project a latitude/longitude pair onto the SVG map box.
function Project(lat, lon, width, height) {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { X: x, Y: y };
}

// The world map card: publisher-home dots sized by output counts.
function PublicationMap() {
  const { t } = useLang();
  // Count the outputs per publisher home from the venue strings.
  const cities = useMemo(() => {
    const venues = [...Papers, ...ConferencePapers, ...BookChapters].map((entry) => entry.Venue || "");
    const counts = new Map();
    for (const venue of venues) {
      const lower = venue.toLowerCase();
      const home = Homes.find((entry) => lower.includes(entry.Key));
      const label = home ? home.City : "Other venues";
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    // Project every home city onto the map box.
    const width = 720;
    const height = 300;
    return Array.from(counts.entries())
      .map(([label, count]) => {
        const home = Homes.find((entry) => entry.City === label);
        if (!home) {
          return null;
        }
        const point = Project(home.Lat, home.Lon, width, height);
        return { Count: count, Label: label, X: point.X, Y: point.Y };
      })
      .filter(Boolean)
      .sort((a, b) => b.Count - a.Count);
  }, []);
  const max = Math.max(1, ...cities.map((city) => city.Count));
  const others = (Papers.length + ConferencePapers.length + BookChapters.length) - cities.reduce((sum, city) => sum + city.Count, 0);

  // Render the map: a light graticule, the home dots, and the legend.
  return (
    <div className="card">
      <h3 className="card-title">{t("Where It Is Published")}</h3>
      <p className="chart-sub">
        {t("The")} {Papers.length + ConferencePapers.length + BookChapters.length} {t("indexed outputs by publisher home city — hover a dot for the exact count.")}
      </p>
      <div className="map-box">
        <svg aria-label={t("Publisher home cities world map")} role="img" viewBox="0 0 720 300">
          {/* The graticule: meridians and parallels every 30 degrees. */}
          {Array.from({ length: 11 }, (_, index) => (
            <line className="map-grid" key={"v" + index} x1={index * 72} x2={index * 72} y1={0} y2={300}/>
          ))}
          {Array.from({ length: 5 }, (_, index) => (
            <line className="map-grid" key={"h" + index} x1={0} x2={720} y1={index * 75} y2={index * 75}/>
          ))}
          {/* The equator, slightly stronger. */}
          <line className="map-grid map-equator" x1={0} x2={720} y1={150} y2={150}/>
          {cities.map((city) => (
            <g key={city.Label}>
              <circle
                  className="map-dot"
                  cx={city.X}
                  cy={city.Y}
                  r={4 + (city.Count / max) * 10}
              >
                <title>{city.Label + " — " + city.Count + " outputs"}</title>
              </circle>
              <text className="map-label" x={city.X + 10} y={city.Y + 4}>{city.Label.split(",")[0]}</text>
            </g>
          ))}
        </svg>
      </div>
      <ul className="chart-legend map-legend">
        {cities.slice(0, 8).map((city) => (
          <li key={city.Label}>{city.Label} — <strong>{city.Count}</strong></li>
        ))}
        {others > 0 ? <li>Other venues — <strong>{others}</strong></li> : null}
      </ul>
    </div>
  );
}

// The co-author network: fetch author lists from Crossref for each DOI,
// then draw the authors who share the most papers with the CV owner.
function CoAuthorNetwork() {
  const { t } = useLang();
  // Hold the load state and the computed graph.
  const [state, setState] = useState("idle");
  const [graph, setGraph] = useState(null);
  const [error, setError] = useState("");

  // Load the author data from Crossref and build the graph.
  const Load = async () => {
    setState("loading");
    setError("");
    try {
      // Take every DOI-bearing output (the journal papers carry most).
      const withDoi = [...Papers, ...ConferencePapers, ...BookChapters]
        .flatMap((entry) => (entry.Links || [])
          .filter((link) => /doi\.org/i.test(link.Url))
          .map((link) => link.Url.replace(/^https?:\/\/doi\.org\//i, "")))
        .slice(0, 40);
      const authorSets = [];
      for (const doi of withDoi) {
        const response = await fetch("https://api.crossref.org/works/" + encodeURIComponent(doi) + "?mailto=cv@hossambalaha.github.io");
        if (!response.ok) {
          continue;
        }
        const payload = await response.json();
        const authors = (payload.message.author || []).map((author) =>
          [author.given, author.family].filter(Boolean).join(" ")).filter(Boolean);
        if (authors.length) {
          authorSets.push(authors);
        }
      }
      if (!authorSets.length) {
        setState("idle");
        setError("No author data came back from Crossref (offline or rate-limited) — try again later.");
        return;
      }
      // Count the co-appearances of every author with the owner.
      const counts = new Map();
      for (const authors of authorSets) {
        for (const author of authors) {
          if (/balaha/i.test(author)) {
            continue;
          }
          counts.set(author, (counts.get(author) || 0) + 1);
        }
      }
      // The top co-authors become the nodes.
      const top = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, weight], index) => ({
          Angle: (index / 10) * Math.PI * 2 - Math.PI / 2,
          Name: name,
          Weight: weight,
        }));
      // Lay the co-authors on a circle around the owner.
      const cx = 210;
      const cy = 170;
      const radius = 120;
      const nodes = top.map((node) => ({
        ...node,
        X: cx + Math.cos(node.Angle) * radius,
        Y: cy + Math.sin(node.Angle) * radius,
      }));
      setGraph({ Nodes: nodes, Papers: authorSets.length });
      setState("loaded");
    } catch (loadError) {
      setState("idle");
      setError(String(loadError && loadError.message ? loadError.message : loadError));
    }
  };

  // Render the load button, the error, or the network.
  return (
    <div className="card">
      <h3 className="card-title">{t("Co-Author Network")}</h3>
      <p className="chart-sub">
        Real co-author data, loaded on demand from the Crossref API: the top collaborators
        connected to the CV owner by shared papers.
      </p>
      {state !== "loaded" ? (
        <div className="network-actions">
          <button className="word-preset-btn" disabled={state === "loading"} onClick={Load} type="button">
            <FaProjectDiagram aria-hidden="true"/> {state === "loading" ? t("Loading co-authors…") : t("Load the co-author network")}
          </button>
          {error ? <span className="mini-meta">{error}</span> : null}
        </div>
      ) : (
        <div className="map-box">
          <svg aria-label={t("Co-Author Network")} role="img" viewBox="0 0 420 340">
            {graph.Nodes.map((node) => (
              <line className="network-edge" key={"e" + node.Name} x1={210} x2={node.X} y1={170} y2={node.Y}>
                <title>{node.Name + " — " + node.Weight + " shared papers"}</title>
              </line>
            ))}
            <circle className="network-owner" cx={210} cy={170} r={20}>
              <title>Hossam Magdy Balaha — {graph.Papers} papers fetched</title>
            </circle>
            <text className="network-owner-label" x={210} y={174}>HMB</text>
            {graph.Nodes.map((node) => (
              <g key={node.Name}>
                <circle className="network-node" cx={node.X} cy={node.Y} r={8 + node.Weight}>
                  <title>{node.Name + " — " + node.Weight + " shared papers"}</title>
                </circle>
                <text className="network-label" x={node.X} y={node.Y - 14 - node.Weight}>{node.Name}</text>
              </g>
            ))}
          </svg>
          <p className="page-footnote">
            Built from {graph.Papers} DOI lookups on api.crossref.org. Node size = shared papers.
          </p>
        </div>
      )}
    </div>
  );
}

// Export both cards.
export { CoAuthorNetwork, PublicationMap };
