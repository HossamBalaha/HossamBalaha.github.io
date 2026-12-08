// Advanced research analytics dashboard for the modern CV app.
//
// A second, lazy-loaded recharts panel on the Analytics page: fifteen
// scientometric views derived from the same shared data files as the
// basic panel — publication seasonality, the yearly type mix, cumulative
// and rolling output, deviations from the career average, a venue
// Paretto and a venue Lorenz curve (with the Gini coefficient), a keyword
// treemap, an effort radar, ranking percentile and impact-versus-rank
// views, the DOI publisher mix, venue loyalty, a publication calendar
// heatmap, and the growth metric strip. Every chart is annotated, every
// chart shows exact values on hover, and the colors follow the live
// theme tokens so light, dark, and high-contrast modes all stay
// on-palette.
import { Fragment, useMemo } from "react";
import { FaDownload } from "react-icons/fa";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  Treemap,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { UseThemeColors } from "@/Hooks/UseThemeColors";
import {
  BookChapters,
  Books,
  CareerCertifications,
  Certifications,
  ConferencePapers,
  ConferenceTalks,
  Papers,
  ScholarRankings,
  ScholarStats,
} from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Pull the four-digit year out of a time text.
function YearOf(Entry) {
  const match = String(Entry.Time || "").match(/(19|20)\d{2}/);
  return match ? match[0] : "";
}

// The full calendar month name for a zero-based month index.
function MonthName(index) {
  return new Date(2024, index, 1).toLocaleString("en-US", { month: "long" });
}

// The short calendar month name for a zero-based month index.
function MonthShort(index) {
  return new Date(2024, index, 1).toLocaleString("en-US", { month: "short" });
}

// The twelve calendar month names, January first.
const MonthNames = Array.from({ length: 12 }, (unused, index) => MonthName(index));

// The twelve short calendar month names, January first.
const MonthShorts = Array.from({ length: 12 }, (unused, index) => MonthShort(index));

// The pattern that matches any calendar month name inside a time text.
const MonthRegex = new RegExp(MonthNames.join("|"));

// The DOI registrant prefixes of the known publishers (unknown prefixes fall back to "Other").
const PublisherPrefixes = {
  "10.3390": "MDPI",
  "10.1109": "IEEE",
  "10.1007": "Springer Nature",
  "10.1016": "Elsevier",
  "10.1155": "Wiley / Hindawi",
  "10.3389": "Frontiers",
  "10.1371": "PLOS",
  "10.1088": "IOP Publishing",
  "10.1117": "SPIE",
  "10.1042": "Portland Press",
  "10.1038": "Springer Nature",
  "10.5121": "CSC / ACST",
  "10.5772": "IntechOpen",
  "10.4018": "IGI Global",
  "10.1002": "Wiley",
  "10.1145": "ACM",
  "10.4103": "Wolters Kluwer",
  "10.11648": "Science PG",
  "10.9734": "BJESBS",
  "10.18280": "AIP/IERI",
};

// Blend the theme accent toward transparency: a low ratio is a light tint, a high ratio is the full accent.
function AccentShade(accent, ratio) {
  const match = accent.match(/^#([0-9a-f]{6})$/i);
  if (!match) {
    return accent;
  }
  const digits = match[1];
  const red = parseInt(digits.slice(0, 2), 16);
  const green = parseInt(digits.slice(2, 4), 16);
  const blue = parseInt(digits.slice(4, 6), 16);
  return "rgba(" + red + ", " + green + ", " + blue + ", " + ratio.toFixed(3) + ")";
}

// A compact, on-palette tooltip for every chart.
function ChartTooltip({ active, label, payload }) {
  if (!active || !payload || !payload.length) {
    return null;
  }
  return (
    <div className="chart-tooltip">
      {label !== undefined && label !== "" ? <div className="chart-tooltip-label">{label}</div> : null}
      {payload.map((entry) => (
        <div className="chart-tooltip-row" key={(entry.dataKey || "") + (entry.name || "")}>
          <span aria-hidden="true" className="chart-tooltip-dot" style={{ background: entry.color || (entry.payload && entry.payload.fill) }}/>
          <span>{entry.name ? entry.name + ":" : ""}</span>
          <strong>{entry.value}</strong>
        </div>
      ))}
    </div>
  );
}

// Download one chart card as a PNG: serialize the card's chart SVG (the
// first svg inside the chart box — the selector skips the download
// button's own icon svg), raster it on a 2x canvas for a crisp image, and
// save it through a blob link.
function DownloadChart(event) {
  const card = event.currentTarget.closest(".chart-card");
  const svg = card && (card.querySelector(".chart-box svg") || card.querySelector("svg"));
  if (!svg) {
    return;
  }
  const source = new XMLSerializer().serializeToString(svg);
  const scale = 2;
  const width = svg.clientWidth || svg.width.baseVal.value || 640;
  const height = svg.clientHeight || svg.height.baseVal.value || 320;
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const context = canvas.getContext("2d");
    context.fillStyle = getComputedStyle(document.body).getPropertyValue("--mv-surface") || "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const title = (card.querySelector(".card-title") || {textContent: "chart"}).textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      link.download = "hmb-cv-" + title + ".png";
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    });
  };
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
}

// Export the advanced analytics charts panel component.
export default function AdvancedCharts() {
  const { t } = useLang();
  // Read the live theme tokens for the chart colors.
  const theme = UseThemeColors();
  const palette = [theme.Primary, theme.Accent, "#f59e0b", "#8b5cf4", "#ef4444", "#10b981", "#06b6d4", "#f472b6"];

  // Derive every chart dataset once from the shared data files.
  const datasets = useMemo(() => {
    const all = [...Papers, ...ConferencePapers, ...BookChapters];

    // 1. The publication seasonality: every dated output grouped by its calendar month.
    const monthMap = new Map(MonthNames.map((name) => [name, 0]));
    for (const entry of all) {
      const match = String(entry.Time || "").match(MonthRegex);
      if (match) {
        monthMap.set(match[0], (monthMap.get(match[0]) || 0) + 1);
      }
    }
    const seasonality = MonthNames.map((name) => ({ Label: name, Publications: monthMap.get(name) }));

    // 2. The per-year output counts, one series per publication type.
    const yearTypeMap = new Map();
    const CountType = (entries, field) => {
      for (const entry of entries) {
        const year = YearOf(entry);
        if (year) {
          const row = yearTypeMap.get(year) || { Label: year, Journal: 0, Conference: 0, Chapters: 0 };
          row[field] += 1;
          yearTypeMap.set(year, row);
        }
      }
    };
    CountType(Papers, "Journal");
    CountType(ConferencePapers, "Conference");
    CountType(BookChapters, "Chapters");
    const byYear = Array.from(yearTypeMap.values()).sort((a, b) => Number(a.Label) - Number(b.Label));

    // 3. The running totals per publication type per year.
    const cumulative = [];
    const running = { Journal: 0, Conference: 0, Chapters: 0 };
    for (const row of byYear) {
      running.Journal += row.Journal;
      running.Conference += row.Conference;
      running.Chapters += row.Chapters;
      cumulative.push({ Label: row.Label, Journal: running.Journal, Conference: running.Conference, Chapters: running.Chapters });
    }

    // 4. The per-year totals with the centered three-year rolling average.
    const yearly = byYear.map((row) => ({ Label: row.Label, Publications: row.Journal + row.Conference + row.Chapters }));
    const rolling = yearly.map((row, index) => {
      const window = yearly.slice(Math.max(0, index - 1), Math.min(yearly.length, index + 2));
      const average = window.reduce((sum, item) => (sum + item.Publications), 0) / window.length;
      return { Label: row.Label, Publications: row.Publications, Rolling: Math.round(average * 10) / 10 };
    });

    // 5. Each year's deviation from the career average per active year.
    const totalPublications = yearly.reduce((sum, row) => (sum + row.Publications), 0);
    const careerAverage = yearly.length ? totalPublications / yearly.length : 0;
    const deviations = yearly.map((row) => ({
      Label: row.Label,
      Publications: row.Publications,
      Deviation: Math.round((row.Publications - careerAverage) * 10) / 10,
    }));

    // 6. The venue Paretto: the top ten venues with the cumulative share of all output.
    const venueMap = new Map();
    for (const entry of all) {
      if (entry.Venue) {
        venueMap.set(entry.Venue, (venueMap.get(entry.Venue) || 0) + 1);
      }
    }
    const venueTotal = Array.from(venueMap.values()).reduce((sum, value) => (sum + value), 0);
    let paretoRunning = 0;
    const parettoVenues = Array.from(venueMap.entries())
      .sort((a, b) => (b[1] - a[1]))
      .slice(0, 10)
      .map(([venue, count]) => {
        paretoRunning += count;
        return {
          Label: venue.length > 18 ? venue.slice(0, 17) + "…" : venue,
          Publications: count,
          Cumulative: Math.round((paretoRunning / venueTotal) * 1000) / 10,
        };
      });

    // 7. The venue Lorenz curve (ascending venue counts) and its Gini coefficient.
    const venueCounts = Array.from(venueMap.values()).sort((a, b) => (a - b));
    const venueCount = venueCounts.length || 1;
    let shareRunning = 0;
    let lorenzArea = 0;
    let previousShare = 0;
    const lorenz = [{ Venues: 0, Publications: 0, Equality: 0 }];
    for (let index = 0; index < venueCounts.length; index += 1) {
      shareRunning += venueCounts[index];
      const share = shareRunning / (venueTotal || 1);
      const step = (index + 1) / venueCount;
      lorenzArea += ((step - (index / venueCount)) * (share + previousShare)) / 2;
      previousShare = share;
      lorenz.push({ Venues: step, Publications: share, Equality: step });
    }
    const gini = Math.round((1 - 2 * lorenzArea) * 100) / 100;

    // 8. The top title keywords (stopwords removed, 4+ occurrences).
    const stop = new Set(["a", "an", "and", "as", "at", "based", "by", "for", "from", "in", "into", "of", "on", "or", "study", "the", "to", "using", "via", "with", "its", "their", "new"]);
    const keywordMap = new Map();
    for (const entry of all) {
      const words = String(entry.Title || "").toLowerCase().match(/[a-z][a-z-]{2,}/g) || [];
      for (const word of words) {
        if (!stop.has(word)) {
          keywordMap.set(word, (keywordMap.get(word) || 0) + 1);
        }
      }
    }
    const keywords = Array.from(keywordMap.entries())
      .filter(([, count]) => (count >= 4))
      .sort((a, b) => (b[1] - a[1]))
      .slice(0, 14)
      .map(([word, count]) => ({ name: word, size: count }));

    // 9. The six effort dimensions, scaled to the strongest one.
    const effort = [
      { Label: "Journal Articles", Value: Papers.length },
      { Label: "Conference Papers", Value: ConferencePapers.length },
      { Label: "Book Chapters", Value: BookChapters.length },
      { Label: "Talks Given", Value: ConferenceTalks.length },
      { Label: "Certifications", Value: Certifications.length + CareerCertifications.length },
      { Label: "Authored Books", Value: Books.length },
    ];
    const effortMax = effort.reduce((top, row) => (row.Value > top ? row.Value : top), 0) || 1;
    const effortRadar = effort.map((row) => ({ Label: row.Label, Value: Math.round((row.Value / effortMax) * 100) }));

    // 10. The ranking rows as percentile scores (100 minus the "Top X" figure).
    const percentiles = (ScholarRankings.Rows || [])
      .map((row) => {
        const match = String(row.Percentile || "").match(/([\d.]+)%/);
        const top = match ? Number(match[1]) : 0;
        const topic = String(row.Topic || "").length > 24 ? String(row.Topic || "").slice(0, 24) + "…" : String(row.Topic || "");
        return { Label: topic + " (" + row.Window + ")", Score: Math.round((100 - top) * 100) / 100 };
      })
      .sort((a, b) => (a.Score - b.Score));

    // 11. The impact-versus-rank points: world rank, impact score, and D-index per topic.
    const impact = (ScholarRankings.Rows || [])
      .map((row) => ({
        DIndex: Number(row.DIndex) || 0,
        Impact: Number(row.ImpactScore) || 0,
        Rank: Number(String(row.WorldRank || "").split("/")[0].replace(/,/g, "").trim()) || 0,
      }))
      .filter((row) => (row.Rank > 0));

    // 12. The publisher mix resolved from the DOI registrant prefixes.
    const publisherCounts = new Map();
    for (const entry of all) {
      for (const link of entry.Links || []) {
        const match = String(link.Url || "").match(/doi\.org\/(10\.\d{4,5})/);
        if (match) {
          const publisher = PublisherPrefixes[match[1]] || "Other";
          publisherCounts.set(publisher, (publisherCounts.get(publisher) || 0) + 1);
        }
      }
    }
    const publishers = Array.from(publisherCounts.entries())
      .map(([publisher, count]) => ({ Label: publisher, Publications: count }))
      .sort((a, b) => (b.Publications - a.Publications))
      .slice(0, 10);

    // 13. The venue loyalty split: repeat venues versus one-off venues.
    const loyalVenues = venueCounts.filter((count) => (count >= 2)).length;
    const loyalty = [
      { Label: "Venues with 2+ publications", Value: loyalVenues },
      { Label: "Single-publication venues", Value: venueCounts.length - loyalVenues },
    ];

    // 14. The publication calendar: one row of twelve month counts per active year.
    const cellMap = new Map();
    for (const entry of all) {
      const year = YearOf(entry);
      const monthMatch = String(entry.Time || "").match(MonthRegex);
      if (year && monthMatch) {
        const key = year + "-" + MonthNames.indexOf(monthMatch[0]);
        cellMap.set(key, (cellMap.get(key) || 0) + 1);
      }
    }
    const heatRows = byYear.map((row) => ({ Label: row.Label, Months: MonthNames.map((unused, index) => (cellMap.get(row.Label + "-" + index) || 0)) }));
    const heatMax = heatRows.reduce((top, row) => row.Months.reduce((inner, value) => (value > inner ? value : inner), top), 0);

    // 15. The growth strip numbers: the span, the average, the best year, and the 3-year CAGR.
    const totals = cumulative.map((row) => ({ Label: row.Label, Total: row.Journal + row.Conference + row.Chapters }));
    const bestRow = yearly.reduce((top, row) => (row.Publications > top.Publications ? row : top), yearly[0] || { Label: "", Publications: 0 });
    const baseTotal = totals.length > 3 ? totals[totals.length - 4].Total : 0;
    const lastTotal = totals.length ? totals[totals.length - 1].Total : 0;
    const cagr = baseTotal > 0 ? Math.round((Math.pow(lastTotal / baseTotal, 1 / 3) - 1) * 1000) / 10 : 0;
    const growth = {
      Average: Math.round((totalPublications / (byYear.length || 1)) * 10) / 10,
      BestCount: bestRow ? bestRow.Publications : 0,
      BestYear: bestRow ? bestRow.Label : "",
      Cagr: cagr,
      Span: byYear.length ? Number(byYear[0].Label) + "–" + Number(byYear[byYear.length - 1].Label) : "",
    };

    return { seasonality, byYear, cumulative, rolling, deviations, parettoVenues, lorenz, gini, keywords, effortRadar, percentiles, impact, publishers, loyalty, heat: heatRows, heatMax, growth };
  }, []);

  // The heatmap cell shading: near-transparent for zero, then the accent interpolated from a light tint to full strength.
  const CellFill = (count) => {
    if (!count) {
      return AccentShade(theme.Accent, 0.05);
    }
    const spread = datasets.heatMax > 1 ? datasets.heatMax - 1 : 1;
    const ratio = (count - 1) / spread;
    return AccentShade(theme.Accent, 0.18 + 0.82 * ratio);
  };

  // The treemap tiles carry one palette color each (a data fill wins over the tree default).
  const treemapData = datasets.keywords.map((row, index) => ({ name: row.name, size: row.size, fill: palette[index % palette.length] }));

  // The radar axes and the loyalty slices translate their labels at render time.
  const radarData = datasets.effortRadar.map((row) => ({ ...row, Label: t(row.Label) }));
  const loyaltyData = datasets.loyalty.map((row) => ({ ...row, Label: t(row.Label) }));

  // Render the fifteen annotated, hoverable charts with their section headings.
  return (
    <div className="charts-panel">
      {/* The panel note: every figure below is computed from the shared CV data. */}
      <p className="chart-sub">{t("Advanced scientometric analytics computed from the shared CV data — publication timing, venue concentration, keyword mining, ranking percentiles, and growth metrics — independent of Google Scholar.")}</p>

      {/* 1. The publication seasonality with on-bar value labels. */}
      <section className="card chart-card" id="seasonality">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Publication Seasonality")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("All indexed publications grouped by publication month, across every year — hover any bar for the exact count.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={280} width="100%">
            <BarChart data={datasets.seasonality} margin={{ bottom: 8, left: -16, right: 12, top: 18 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="Label" interval={0} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 10 }} tickMargin={10}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Publications") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Primary + "14" }}/>
              <Bar dataKey="Publications" fill={theme.Primary} name={t("Publications")} radius={[4, 4, 0, 0]}>
                <LabelList dataKey="Publications" fill={theme.Ink} fontSize={11} position="top"/>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Month")}</p>
        </div>
      </section>

      {/* 2. The output type mix stacked per year. */}
      <section className="card chart-card" id="type-mix-by-year">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Output Type Mix by Year")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("The yearly output stacked by journal articles, conference papers, and book chapters — hover any segment for the exact count.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <BarChart data={datasets.byYear} margin={{ bottom: 18, left: -16, right: 12, top: 12 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={14}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Publications") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Primary + "14" }}/>
              <Legend iconSize={10} labelStyle={{ color: theme.Ink }} wrapperStyle={{ fontSize: "0.78rem", paddingTop: 6 }}/>
              <Bar dataKey="Journal" fill={theme.Primary} name={t("Journal Articles")} stackId="mix"/>
              <Bar dataKey="Conference" fill={theme.Accent} name={t("Conference Papers")} stackId="mix"/>
              <Bar dataKey="Chapters" fill="#f59e0b" name={t("Book Chapters")} radius={[4, 4, 0, 0]} stackId="mix"/>
            </BarChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Year")}</p>
        </div>
      </section>

      {/* 3. The cumulative output per type as three lines. */}
      <section className="card chart-card" id="cumulative-by-type">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Cumulative Output by Type")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("The running totals of journal articles, conference papers, and book chapters per year — hover for the exact values.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <LineChart data={datasets.cumulative} margin={{ bottom: 18, left: -16, right: 12, top: 12 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={14}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Cumulative total") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
              <Tooltip content={<ChartTooltip/>}/>
              <Legend iconSize={10} labelStyle={{ color: theme.Ink }} wrapperStyle={{ fontSize: "0.78rem", paddingTop: 6 }}/>
              <Line dataKey="Journal" dot={{ fill: theme.Primary, r: 3 }} name={t("Journal Articles")} stroke={theme.Primary} strokeWidth={2} type="monotone"/>
              <Line dataKey="Conference" dot={{ fill: theme.Accent, r: 3 }} name={t("Conference Papers")} stroke={theme.Accent} strokeWidth={2} type="monotone"/>
              <Line dataKey="Chapters" dot={{ fill: "#f59e0b", r: 3 }} name={t("Book Chapters")} stroke="#f59e0b" strokeWidth={2} type="monotone"/>
            </LineChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Year")}</p>
        </div>
      </section>

      {/* 4. The per-year output with its centered three-year rolling average. */}
      <section className="card chart-card" id="rolling-average">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Rolling 3-Year Average")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("The per-year output (grey bars) with its centered three-year rolling average (line) — hover for the exact values.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <ComposedChart data={datasets.rolling} margin={{ bottom: 18, left: -16, right: 12, top: 12 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={14}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Publications") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Primary + "14" }}/>
              <Bar dataKey="Publications" fill={theme.Muted} name={t("Publications")} radius={[4, 4, 0, 0]}/>
              <Line dataKey="Rolling" dot={{ fill: theme.Primary, r: 3 }} name={t("Rolling average")} stroke={theme.Primary} strokeWidth={2.5} type="monotone"/>
            </ComposedChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Year")}</p>
        </div>
      </section>

      {/* 5. Each year's deviation from the career average. */}
      <section className="card chart-card" id="output-vs-average">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Annual Output vs Career Average")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("Each year's deviation from the career average of")} {datasets.growth.Average} {t("publications per active year — bars above the axis are stronger years.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={280} width="100%">
            <BarChart data={datasets.deviations} margin={{ bottom: 18, left: -16, right: 12, top: 12 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={14}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Deviation") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Accent + "12" }}/>
              <Bar dataKey="Deviation" name={t("Deviation")}>
                {datasets.deviations.map((row) => (
                  <Cell fill={row.Deviation >= 0 ? theme.Accent : theme.Muted} key={row.Label}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Year")}</p>
        </div>
      </section>

      {/* 6. The classic venue Paretto: bars and a cumulative share line. */}
      <section className="card chart-card" id="pareto-venues">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Paretto Analysis of Venues")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("The top ten venues by publication count (bars) with the cumulative share of the indexed output they cover (line) — the classic concentration view.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={340} width="100%">
            <ComposedChart data={datasets.parettoVenues} margin={{ bottom: 4, left: -16, right: 4, top: 12 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis angle={-32} dataKey="Label" height={80} interval={0} stroke={theme.Muted} textAnchor="end" tick={{ fill: theme.Muted, fontSize: 10 }} tickMargin={12}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Publications") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} yAxisId="count"/>
              <YAxis domain={[0, 100]} orientation="right" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 11 }} tickFormatter={(value) => (Math.round(value) + "%")} yAxisId="share"/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Primary + "14" }}/>
              <Bar dataKey="Publications" fill={theme.Primary} name={t("Publications")} radius={[4, 4, 0, 0]} yAxisId="count"/>
              <Line dataKey="Cumulative" dot={{ fill: theme.Accent, r: 3 }} name={t("Cumulative share")} stroke={theme.Accent} strokeWidth={2.5} yAxisId="share"/>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 7. The venue Lorenz curve with the Gini coefficient. */}
      <section className="card chart-card" id="lorenz-curve">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Lorenz Curve — Venue Concentration")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("Gini =")} {datasets.gini.toFixed(2)} {t("— higher means more concentrated; the diagonal is perfect equality.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <LineChart data={datasets.lorenz} margin={{ bottom: 18, left: -16, right: 16, top: 12 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3"/>
              <XAxis dataKey="Venues" domain={[0, 1]} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickFormatter={(value) => (Math.round(value * 100) + "%")} type="number"/>
              <YAxis dataKey="Publications" domain={[0, 1]} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Share of publications") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickFormatter={(value) => (Math.round(value * 100) + "%")} type="number"/>
              <Tooltip content={<ChartTooltip/>}/>
              <Line dataKey="Publications" dot={false} name={t("Lorenz curve (venues)")} stroke={theme.Primary} strokeDasharray="4 3" strokeWidth={2.5} type="linear"/>
              <Line dataKey="Equality" dot={false} name={t("Perfect equality")} stroke={theme.Muted} strokeWidth={1.5} type="linear"/>
            </LineChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Share of venues")}</p>
        </div>
      </section>

      {/* 8. The top title keywords as a proportional treemap. */}
      <section className="card chart-card" id="keywords-treemap">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Top Keywords Treemap")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("The recurring title keywords as proportional tiles (stopwords removed, 4+ occurrences) — hover any tile for its count.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={360} width="100%">
            <Treemap aspectRatio={4 / 3} data={treemapData} dataKey="size" fill={theme.Primary} isAnimationActive={false} nameKey="name" stroke="var(--mv-surface)">
              <Tooltip content={<ChartTooltip/>}/>
            </Treemap>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Title occurrences")}</p>
        </div>
      </section>

      {/* 9. The research effort radar across six dimensions. */}
      <section className="card chart-card" id="effort-radar">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Research Effort Radar")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("Six effort dimensions scaled to the strongest one (100%) — journal articles, conference papers, book chapters, talks, certifications, and authored books.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={340} width="100%">
            <RadarChart data={radarData} outerRadius="70%">
              <PolarGrid stroke={theme.Border}/>
              <PolarAngleAxis dataKey="Label" tick={{ fill: theme.Muted, fontSize: 11 }}/>
              <PolarRadiusAxis domain={[0, 100]} stroke={theme.Border} tick={{ fill: theme.Muted, fontSize: 10 }} tickFormatter={(value) => (Math.round(value) + "%")}/>
              <Radar dataKey="Value" fill={theme.Primary} fillOpacity={0.35} name={t("Percent of maximum")} stroke={theme.Primary} strokeWidth={2}/>
              <Tooltip content={<ChartTooltip/>}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 10. The ranked topics as a percentile ladder. */}
      <section className="card chart-card" id="percentile-ladder">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Topic Percentile Ladder")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("Every ranked topic as a percentile score (100 minus the 'Top X' figure), labeled with its ranking window — hover for the exact score.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={440} width="100%">
            <BarChart data={datasets.percentiles} layout="vertical" margin={{ bottom: 8, left: 10, right: 52, top: 8 }}>
              <CartesianGrid horizontal={false} stroke={theme.Border} strokeDasharray="3 3"/>
              <XAxis domain={[0, 100]} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
              <YAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 10 }} type="category" width={230}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Primary + "12" }}/>
              <Bar dataKey="Score" fill={theme.Primary} name={t("Percentile score")} radius={[0, 4, 4, 0]}>
                <LabelList dataKey="Score" fill={theme.Ink} fontSize={10} position="right"/>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Percentile score")}</p>
        </div>
      </section>

      {/* 11. The impact score against the world rank per topic. */}
      <section className="card chart-card" id="impact-vs-rank">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Impact vs World Rank")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("Every ranked topic by world rank and impact score — the bubble size is the D-index, and a lower rank is better.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={320} width="100%">
            <ScatterChart margin={{ bottom: 18, left: -16, right: 18, top: 12 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3"/>
              <XAxis allowDecimals={false} dataKey="Rank" domain={[0, "dataMax"]} reversed stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
              <YAxis dataKey="Impact" domain={[0, 100]} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Impact score") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
              <ZAxis dataKey="DIndex" range={[60, 400]}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ strokeDasharray: "3 3" }}/>
              <Scatter data={datasets.impact} fill={palette[0]} name={t("Ranked topics")}/>
            </ScatterChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("World rank (lower is better)")}</p>
        </div>
      </section>

      {/* 12. The publisher mix resolved from the DOI prefixes. */}
      <section className="card chart-card" id="doi-publishers">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Publisher Mix by DOI Prefix")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("Every indexed DOI resolved to its registrant publisher (unknown prefixes grouped as 'Other') — the top ten by count.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <BarChart data={datasets.publishers} layout="vertical" margin={{ bottom: 8, left: 10, right: 40, top: 8 }}>
              <CartesianGrid horizontal={false} stroke={theme.Border} strokeDasharray="3 3"/>
              <XAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
              <YAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 11 }} type="category" width={170}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Accent + "12" }}/>
              <Bar dataKey="Publications" fill={theme.Accent} name={t("Publications")} radius={[0, 4, 4, 0]}>
                <LabelList dataKey="Publications" fill={theme.Ink} fontSize={11} position="right"/>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="chart-caption">{t("Publications")}</p>
        </div>
      </section>

      {/* 13. The venue loyalty donut: repeat venues versus one-offs. */}
      <section className="card chart-card" id="venue-loyalty">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Venue Loyalty")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("How many venues saw at least two publications versus the one-offs — hover a slice for the exact counts.")}
        </p>
        <div className="chart-box chart-pie-row">
          <ResponsiveContainer height={230} width="100%">
            <PieChart>
              <Pie
                  data={loyaltyData}
                  dataKey="Value"
                  innerRadius={52}
                  nameKey="Label"
                  outerRadius={86}
                  paddingAngle={3}
                  stroke="var(--mv-surface)"
              >
                {loyaltyData.map((entry, index) => (
                  <Cell fill={palette[index % palette.length]} key={entry.Label}/>
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip/>}/>
            </PieChart>
          </ResponsiveContainer>
          <ul className="chart-legend">
            {loyaltyData.map((entry, index) => (
              <li key={entry.Label}>
                <span aria-hidden="true" className="chart-tooltip-dot" style={{ background: palette[index % palette.length] }}/>
                {entry.Label} — <strong>{entry.Value}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 14. The publication calendar heatmap (a plain grid, with a hidden SVG twin for the PNG export). */}
      <section className="card chart-card" id="pub-heatmap">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Publication Activity Heatmap")}</h3>
          <button
              aria-label={t("Download this chart as PNG")}
              className="chart-download"
              onClick={DownloadChart}
              title={t("Download this chart as PNG")}
              type="button"
          >
            <FaDownload aria-hidden="true"/>
          </button>
        </div>
        <p className="chart-sub">
          {t("The publication calendar — every active year by month; darker cells mean more output.")}
        </p>
        <div className="chart-box">
          {/* The visible calendar grid: one row per active year, one column per month. */}
          <div style={{ alignItems: "center", display: "grid", gap: "4px", gridTemplateColumns: "48px repeat(12, 1fr)" }}>
            <span aria-hidden="true"/>
            {MonthShorts.map((name) => (
              <span key={name} style={{ color: theme.Muted, fontSize: "0.66rem", textAlign: "center" }}>{name}</span>
            ))}
            {datasets.heat.map((row) => (
              <Fragment key={row.Label}>
                <span style={{ color: theme.Muted, fontSize: "0.74rem" }}>{row.Label}</span>
                {row.Months.map((count, index) => (
                  <span
                      key={index}
                      style={{ aspectRatio: "1.55 / 1", background: CellFill(count), borderRadius: "3px" }}
                      title={MonthName(index) + " " + row.Label + ": " + count}
                  />
                ))}
              </Fragment>
            ))}
          </div>
          {/* The intensity legend for the heatmap cells. */}
          <div style={{ alignItems: "center", display: "flex", fontSize: "0.72rem", gap: "14px", marginTop: "10px" }}>
            {[0, 1, 2, 3].map((level) => (
              <span key={level} style={{ alignItems: "center", display: "inline-flex", gap: "5px" }}>
                <span aria-hidden="true" style={{ background: CellFill(level === 3 ? 3 : level), borderRadius: "3px", display: "inline-block", height: "11px", width: "11px" }}/>
                {level === 3 ? t("3+") : level}
              </span>
            ))}
          </div>
          {/* The hidden SVG twin of the grid, clipped out of sight: the PNG export serializes the card's first svg, so the heatmap ships a raster-ready copy. */}
          <div aria-hidden="true" style={{ height: 0, overflow: "hidden" }}>
            <svg fontFamily="sans-serif" height={26 + datasets.heat.length * 32} viewBox={"0 0 760 " + (26 + datasets.heat.length * 32)} width={760}>
              {MonthShorts.map((name, index) => (
                <text dominantBaseline="middle" fill={theme.Muted} fontSize={10} key={name} textAnchor="middle" x={64 + index * 58 + 27} y={13}>{name}</text>
              ))}
              {datasets.heat.map((row, rowIndex) => (
                <g key={row.Label}>
                  <text dominantBaseline="middle" fill={theme.Muted} fontSize={11} x={8} y={26 + rowIndex * 32 + 16}>{row.Label}</text>
                  {row.Months.map((count, monthIndex) => (
                    <rect fill={CellFill(count)} height={26} key={monthIndex} rx={3} width={54} x={64 + monthIndex * 58} y={26 + rowIndex * 32 + 2}/>
                  ))}
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      {/* 15. The growth and impact metric strip (no chart SVG, so it carries no download button). */}
      <section className="card chart-card" id="growth-metrics">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Growth & Impact Metrics")}</h3>
        </div>
        <p className="chart-sub">
          {t("The career-wide growth numbers, all computed from the indexed publications.")}
        </p>
        <div className="forecast-grid">
          <div className="freelance-stat">
            <span className="stat-value">{datasets.growth.Span}</span>
            <span className="stat-label">{t("Active Years")}</span>
          </div>
          <div className="freelance-stat">
            <span className="stat-value">{datasets.growth.Average}</span>
            <span className="stat-label">{t("Average per year")}</span>
          </div>
          <div className="freelance-stat">
            <span className="stat-value">{datasets.growth.BestCount}</span>
            <span className="stat-label">{t("Best year")}: {datasets.growth.BestYear}</span>
          </div>
          <div className="freelance-stat">
            <span className="stat-value">{datasets.growth.Cagr}%</span>
            <span className="stat-label">{t("3-Year CAGR")}</span>
          </div>
          <div className="freelance-stat">
            <span className="stat-value">{ScholarStats.HIndex} · {ScholarStats.I10Index}</span>
            <span className="stat-label">{t("H-Index vs i10-Index")}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
