// The publication geography: a world map of where the outputs are
// published (publisher home cities, derived from the venue strings) and
// a co-author network loaded on demand from the Crossref API.
//
// The map is honest about what it shows: dots sit on the publishers'
// headquarters cities, sized by how many of the CV's outputs ran there,
// and it auto-zooms and scales to the plotted cities so the cluster of
// publisher homes fills the box instead of shrinking into a corner of an
// empty world map.
//
// The network is real data when the visitor clicks load: every DOI is
// asked about on api.crossref.org in a handful of batched filter queries
// (far friendlier to Crossref's rate limits than one request per DOI —
// one-per-DOI is what used to 429 and report "34 lookups failed").
import { useLayoutEffect, useMemo, useRef, useState } from "react";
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

// The whole-world map box every city is projected onto.
const WorldWidth = 720;
const WorldHeight = 300;

// Project a latitude/longitude pair onto the SVG map box.
function Project(lat, lon, width, height) {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { X: x, Y: y };
}

// The world map card: publisher-home dots sized by output counts, with
// the viewBox auto-zoomed onto the plotted cities (the publishers cluster
// in Europe and the US Northeast — on the full world map they all crowd
// into one corner; the zoom scales the dots, labels, and graticule to
// fill the card).
function PublicationMap() {
  const { t } = useLang();
  // Track the rendered map-box width so the dots and labels can be
  // scaled to readable on-screen sizes whatever the column width is
  // (the auto-zoomed viewBox maps onto the full box, never a horizontal
  // scroll strip).
  const boxRef = useRef(null);
  const [boxWidth, setBoxWidth] = useState(0);
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || typeof ResizeObserver === "undefined") {
      return undefined;
    }
    const observer = new ResizeObserver((entries) => {
      const width = entries[0] ? entries[0].contentRect.width : 0;
      setBoxWidth(width > 0 ? width : 0);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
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
    return Array.from(counts.entries())
      .map(([label, count]) => {
        const home = Homes.find((entry) => entry.City === label);
        if (!home) {
          return null;
        }
        const point = Project(home.Lat, home.Lon, WorldWidth, WorldHeight);
        return { Count: count, Label: label, X: point.X, Y: point.Y };
      })
      .filter(Boolean)
      .sort((a, b) => b.Count - a.Count);
  }, []);
  const max = Math.max(1, ...cities.map((city) => city.Count));
  const others = (Papers.length + ConferencePapers.length + BookChapters.length) - cities.reduce((sum, city) => sum + city.Count, 0);

  // Auto-zoom and scale: bound the plotted cities, pad the box, keep the
  // world's 12:5 aspect (so nothing distorts), and clamp it to the world.
  const zoom = useMemo(() => {
    if (!cities.length) {
      return { X: 0, Y: 0, W: WorldWidth, H: WorldHeight };
    }
    const xs = cities.map((city) => city.X);
    const ys = cities.map((city) => city.Y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const padX = Math.max(34, (maxX - minX) * 0.26);
    const padY = Math.max(26, (maxY - minY) * 0.26);
    let needW = (maxX - minX) + padX * 2;
    let needH = (maxY - minY) + padY * 2;
    // Fit to the world's aspect ratio (720:300 = 12:5) so the zoom never
    // stretches the map; the larger requirement wins.
    if (needW / needH < WorldWidth / WorldHeight) {
      needW = needH * (WorldWidth / WorldHeight);
    } else {
      needH = needW / (WorldWidth / WorldHeight);
    }
    // A floor on the zoom: a single-city cluster still keeps context.
    if (needW < 210) {
      needW = 210;
      needH = needW / (WorldWidth / WorldHeight);
    }
    // Never zoom past the whole world.
    needW = Math.min(needW, WorldWidth);
    needH = Math.min(needH, WorldHeight);
    // Center on the cities' centroid, clamped inside the world box.
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const X = Math.max(0, Math.min(WorldWidth - needW, centerX - needW / 2));
    const Y = Math.max(0, Math.min(WorldHeight - needH, centerY - needH / 2));
    return { X, Y, W: needW, H: needH };
  }, [cities]);

  // The graticule inside the zoomed box: meridians every 72 units and
  // parallels every 75 units (the world's 30-degree steps) that intersect
  // the visible window.
  const meridians = useMemo(() => {
    const lines = [];
    for (let x = 0; x <= WorldWidth; x += 72) {
      if (x >= zoom.X - 1 && x <= zoom.X + zoom.W + 1) {
        lines.push(x);
      }
    }
    return lines;
  }, [zoom]);
  const parallels = useMemo(() => {
    const lines = [];
    for (let y = 0; y <= WorldHeight; y += 75) {
      if (y >= zoom.Y - 1 && y <= zoom.Y + zoom.H + 1) {
        lines.push(y);
      }
    }
    return lines;
  }, [zoom]);
  const equatorVisible = 150 >= zoom.Y - 1 && 150 <= zoom.Y + zoom.H + 1;

  // The render scale: how many screen pixels one map unit occupies once
  // the zoomed viewBox is stretched over the measured box width. Every
  // on-screen size below is authored in pixels and divided by it, so the
  // dots, labels, and spacing stay readable at every column width.
  const scale = Math.min(2.2, Math.max(0.45, (boxWidth > 0 ? boxWidth / zoom.W : 1)));
  const ToUnits = (px) => px / scale;

  // The label layout: each city's name sits beside its dot, clamped
  // inside the zoomed box (a label that would run past the right edge
  // flips to the dot's left side), placed into one of three vertical
  // bands (below, above, and higher above the dot) through greedy
  // collision checks so the dense European cluster never stacks into
  // one unreadable line. The width estimate (5.6 px per character at
  // the 10px label font) is what the clamps check against. The
  // computation is a handful of arithmetic per city — recomputing it on
  // render (no memo) keeps the scale dependency honest and warning-free.
  const labels = (() => {
    const rightEdge = zoom.X + zoom.W;
    const leftEdge = zoom.X;
    const sorted = [...cities].sort((a, b) => a.X - b.X);
    // The occupied horizontal spans per band: below, above, higher.
    const bands = [[], [], []];
    const placed = new Map();
    for (const city of sorted) {
      const radiusU = ToUnits(4 + (city.Count / max) * 10);
      const text = city.Label.split(",")[0];
      const widthU = ToUnits(text.length * 5.6);
      const gapU = ToUnits(5);
      let x = city.X + radiusU + gapU;
      let anchor = "start";
      if (x + widthU > rightEdge - ToUnits(6)) {
        // Not enough room on the right — flip to the left of the dot.
        x = city.X - radiusU - gapU;
        anchor = "end";
        if (x - widthU < leftEdge + ToUnits(6)) {
          // Not enough room on either side — center over the dot.
          x = city.X;
          anchor = "middle";
        }
      }
      // The label's horizontal span (accounting for the anchor).
      const x1 = anchor === "end" ? x - widthU : (anchor === "middle" ? x - widthU / 2 : x);
      const x2 = x1 + widthU;
      // The three candidate bands: below the dot, just above it, and
      // one step higher; take the first without a horizontal collision.
      const candidates = [
        city.Y + radiusU + ToUnits(9),
        city.Y - radiusU - ToUnits(6),
        city.Y - radiusU - ToUnits(22),
      ];
      let y = candidates[0];
      for (let bandIndex = 0; bandIndex < candidates.length; bandIndex += 1) {
        const candidateY = candidates[bandIndex];
        const clash = bands[bandIndex].some(([a, b]) => x1 < b + gapU && a - gapU < x2);
        if (!clash) {
          y = candidateY;
          break;
        }
      }
      // Clamp the chosen band inside the zoomed box.
      if (y < zoom.Y + ToUnits(12)) {
        y = city.Y + radiusU + ToUnits(9);
      } else if (y > zoom.Y + zoom.H - ToUnits(6)) {
        y = city.Y - radiusU - ToUnits(6);
      }
      // Record the occupied span in the band the label actually sits in.
      const chosenBand = y > city.Y ? 0 : (y < city.Y - ToUnits(15) ? 2 : 1);
      bands[chosenBand].push([x1, x2]);
      placed.set(city.Label, { Anchor: anchor, FontUnits: ToUnits(10), Key: city.Label, Text: text, X: x, Y: y });
    }
    // Return the labels in the cities' (count-sorted) order.
    return cities.map((city) => placed.get(city.Label)).filter(Boolean);
  })();

  // Render the map: the zoomed graticule, the home dots, and the legend.
  return (
    <div className="card">
      <h3 className="card-title">{t("Where It Is Published")}</h3>
      <p className="chart-sub">
        {t("The")} {Papers.length + ConferencePapers.length + BookChapters.length} {t("indexed outputs by publisher home city — hover a dot for the exact count.")}
      </p>
      <div className="map-box" ref={boxRef}>
        <svg aria-label={t("Publisher home cities world map")} role="img" viewBox={zoom.X + " " + zoom.Y + " " + zoom.W + " " + zoom.H}>
          {/* The graticule: the meridians and parallels visible in the
              zoomed window, every 30 degrees of the world. */}
          {meridians.map((x) => (
            <line className="map-grid" key={"v" + x} x1={x} x2={x} y1={zoom.Y} y2={zoom.Y + zoom.H}/>
          ))}
          {parallels.map((y) => (
            <line className="map-grid" key={"h" + y} x1={zoom.X} x2={zoom.X + zoom.W} y1={y} y2={y}/>
          ))}
          {/* The equator, slightly stronger, when the zoom shows it. */}
          {equatorVisible ? (
            <line className="map-grid map-equator" x1={zoom.X} x2={zoom.X + zoom.W} y1={150} y2={150}/>
          ) : null}
          {cities.map((city) => (
            <g key={city.Label}>
              <circle
                  className="map-dot"
                  cx={city.X}
                  cy={city.Y}
                  r={ToUnits(4 + (city.Count / max) * 10)}
              >
                <title>{city.Label + " — " + city.Count + " outputs"}</title>
              </circle>
            </g>
          ))}
          {/* The labels render after the dots so their halo sits on top
              of every dot it touches. */}
          {labels.map((label) => (
            <text
                className="map-label"
                key={label.Key}
                style={{ fontSize: label.FontUnits.toFixed(2) + "px" }}
                textAnchor={label.Anchor}
                x={label.X}
                y={label.Y}
            >{label.Text}</text>
          ))}
        </svg>
      </div>
      <ul className="chart-legend map-legend">
        {cities.slice(0, 8).map((city) => (
          <li key={city.Label}>{city.Label} — <strong>{city.Count}</strong></li>
        ))}
        {others > 0 ? <li>{t("Other venues — ")}<strong>{others}</strong></li> : null}
      </ul>
    </div>
  );
}

// Ask Crossref about a batch of DOIs in ONE filter query (the filter ORs
// repeated doi: clauses), returning the matched works or null on any
// failure. One request per ~40 DOIs instead of one per DOI keeps the
// load inside Crossref's rate limits — the per-DOI pattern is what
// tripped 429s and left the graph built from a fraction of the data.
async function FetchAuthorBatch(dois) {
  const url = "https://api.crossref.org/works?filter="
    + dois.map((doi) => "doi:" + doi).join(",")
    + "&rows=100&select=DOI,author&mailto=cv@hossambalaha.github.io";
  try {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) {
      return null;
    }
    const payload = await response.json();
    const items = payload && payload.message && payload.message.items;
    return Array.isArray(items) ? items : null;
  } catch {
    // Network failure, timeout, or CORS block for this whole batch.
    return null;
  }
}

// The co-author network: fetch author lists from Crossref for every DOI
// (batched), then draw the authors who share the most papers with the
// CV owner.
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
      // Collect the unique DOI-bearing outputs (deduped — the same DOI
      // can appear on more than one link).
      const seen = new Set();
      const withDoi = [];
      for (const entry of [...Papers, ...ConferencePapers, ...BookChapters]) {
        for (const link of entry.Links || []) {
          const match = String(link.Url || "").match(/doi\.org\/(10\.[^\s?#]+)/i);
          if (!match) {
            continue;
          }
          const doi = match[1].replace(/\/$/, "");
          if (!seen.has(doi)) {
            seen.add(doi);
            withDoi.push(doi);
          }
        }
      }
      // Fetch in serialized batches of forty with a pause and one retry
      // each — a burst of parallel queries can trip a 429 and silently
      // undercount the graph.
      const authorSets = [];
      let matched = 0;
      let failed = 0;
      for (let index = 0; index < withDoi.length; index += 40) {
        const batch = withDoi.slice(index, index + 40);
        let items = await FetchAuthorBatch(batch);
        if (!items) {
          await new Promise((resolve) => window.setTimeout(resolve, 1200));
          items = await FetchAuthorBatch(batch);
        }
        if (!items) {
          failed += batch.length;
          continue;
        }
        matched += items.length;
        for (const item of items) {
          const authors = (item.author || []).map((author) =>
            [author.given, author.family].filter(Boolean).join(" ")).filter(Boolean);
          if (authors.length) {
            authorSets.push(authors);
          }
        }
        if (index + 40 < withDoi.length) {
          await new Promise((resolve) => window.setTimeout(resolve, 600));
        }
      }
      if (!authorSets.length) {
        setState("idle");
        setError(t("Could not reach api.crossref.org — the network, an extension, or the browser blocked it (or Crossref rate-limited it). Try again later."));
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
      // The reported figure: how many DOI lookups built this graph and
      // how many were skipped (unmatched or unreachable batches).
      setGraph({ Nodes: nodes, Papers: matched, Failed: failed, Total: withDoi.length });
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
            {state === "loading" ? (
              <>
                <span aria-hidden="true" className="btn-spinner"/>
                {t("Loading co-authors…")}
              </>
            ) : (
              <>
                <FaProjectDiagram aria-hidden="true"/> {t("Load the co-author network")}
              </>
            )}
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
            {t("Built from")} {graph.Papers} {t("DOI lookups. Node size = shared papers.")}
            {graph.Failed ? " " + graph.Failed + " " + t("lookups failed and were skipped.") : ""}
          </p>
        </div>
      )}
    </div>
  );
}

// Export both cards.
export { CoAuthorNetwork, PublicationMap };
