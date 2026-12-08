// The Research Analytics page: the deep-dive dashboard — the citation
// forecast and every research chart (trajectory, publication mix, venues,
// keywords, certifications, effort) — split out of the Rankings page so
// Rankings stays a metrics-and-record page and this one carries the
// charts.
import { Suspense, lazy, useMemo } from "react";
import { FaChartLine } from "react-icons/fa";
import { Link } from "react-router-dom";

import { PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import {
  BookChapters,
  CareerCertifications,
  Certifications,
  ConferencePapers,
  ConferenceTalks,
  ExtractYear,
  Papers,
  ScholarRankings,
  ScholarStats,
} from "@/Data/DataIndex";

import { BuildAnalyticsCSV } from "@/Utils/Exports";

import { useLang } from "@/Data/LanguageContext";
import { FaFileCsv } from "react-icons/fa";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { UseScholarApi } from "@/Hooks/UseScholarApi";
import { UseThemeColors } from "@/Hooks/UseThemeColors";

// The recharts dashboard is code-split: it only loads with this page.
const ChartsPanel = lazy(() => import("@/Components/ChartsPanel"));

// The advanced scientometric dashboard is code-split the same way.
const AdvancedCharts = lazy(() => import("@/Components/AdvancedCharts"));

// The live charts' hover annotation (the same card style as the panel's).
function ChartTooltipPlain({ active, label, payload }) {
  if (!active || !payload || !payload.length) {
    return null;
  }
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">{label}</div>
      {payload.map((entry) => (
        <div className="chart-tooltip-row" key={(entry.dataKey || "") + (entry.name || "")}>
          <span aria-hidden="true" className="chart-tooltip-dot" style={{ background: entry.color }}/>
          <span>{entry.name ? entry.name + ":" : ""}</span>
          <strong>{entry.value}</strong>
        </div>
      ))}
    </div>
  );
}

// Export the Research Analytics page component.
export default function AnalyticsPage() {
  // The keyword word cloud: the shared keywords dataset, weighted by
  // title occurrences and rendered as scaled text rows (no chart
  // library — a plain weighted board).
  const keywordCloud = useMemo(() => {
    const counter = new Map();
    for (const entry of [...Papers, ...ConferencePapers, ...BookChapters]) {
      const words = String(entry.Title || "").toLowerCase().match(/[a-z][a-z]+/g) || [];
      const stop = new Set(["the", "and", "for", "with", "using", "via", "from", "into", "based", "towards", "toward", "over", "under", "about"]);
      for (const word of words) {
        if (word.length < 4 || stop.has(word)) {
          continue;
        }
        counter.set(word, (counter.get(word) || 0) + 1);
      }
    }
    return Array.from(counter.entries())
      .filter(([, count]) => count >= 3)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30);
  }, []);

  // The live palette tokens and the live scholar-API payload.
  const theme = UseThemeColors();
  const live = UseScholarApi();
  const inv = live.Data && live.Data.WorksInventory ? live.Data.WorksInventory : null;
  // The live insight numbers: the best year, the per-year average, and
  // the total — computed from the works inventory.
  const insights = inv && inv.ByYear.length ? (() => {
    const total = inv.ByYear.reduce((sum, row) => sum + row.Count, 0);
    const best = inv.ByYear.reduce((top, row) => (row.Count > top.Count ? row : top), inv.ByYear[0]);
    return {
      average: Math.round((total / inv.ByYear.length) * 10) / 10,
      best,
      total,
    };
  })() : null;
  const palette = [theme.Primary, theme.Accent, "#f59e0b", "#8b5cf4", "#ef4444", "#10b981", "#06b981", "#f472b6"];

  const { t } = useLang();
  // Compute the transparent trend forecast from the shared data: a
  // least-squares line over the recent per-year output counts, then the
  // known citations-per-output rate applied to the projected total.
  const forecast = useMemo(() => {
    // The per-year output counts, exactly like the chart's series.
    const years = {};
    for (const entry of [...Papers, ...ConferencePapers, ...BookChapters]) {
      const year = ExtractYear(entry.Time);
      if (year) {
        years[year] = (years[year] || 0) + 1;
      }
    }
    const keys = Object.keys(years).sort();
    // Fit a least-squares line over the last five years.
    const recent = keys.slice(-5);
    const n = recent.length || 1;
    const sumX = recent.reduce((sum, year, index) => sum + index, 0);
    const sumY = recent.reduce((sum, year) => sum + years[year], 0);
    const sumXY = recent.reduce((sum, year, index) => sum + index * years[year], 0);
    const sumXX = recent.reduce((sum, year, index) => sum + index * index, 0);
    const slope = (n * sumXY - sumX * sumY) / Math.max(1e-9, n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    const nextYear = recent.length ? Number(recent[recent.length - 1]) + 1 : new Date().getFullYear() + 1;
    const projectedCount = Math.max(0, Math.round(intercept + slope * recent.length));
    const totalOutputs = Papers.length + ConferencePapers.length + BookChapters.length;
    const citationsStat = ScholarRankings.Stats.find((stat) => stat.Label.includes("Citations"));
    const citationCount = Number(String(citationsStat ? citationsStat.Value : "0").replace(/,/g, "")) || 0;
    const perOutput = totalOutputs ? citationCount / totalOutputs : 0;
    return {
      citationsPerOutput: perOutput.toFixed(1),
      nextYear,
      projectedCitations: Math.round(perOutput * (totalOutputs + projectedCount)),
      projectedOutputs: totalOutputs + projectedCount,
    };
  }, []);

  // Render the forecast and the full charts dashboard.
  return (
    <div>
      <Seo
          Description="Research analytics of Hossam Magdy Balaha: the publication trajectory, the output mix by type, top venues and keywords, certifications by year, and a transparent citation forecast."
          Title="Research Analytics"
      />
      <PageHeader
          Subtitle="The full charts dashboard — trajectory, mix, venues, keywords, and the forecast."
          Title="Research Analytics"
      />
      {/* The data-freshness chip: when the metrics were last verified. */}
      <p className="freshness-row">
        <span className="freshness-chip" title={t("The date the underlying metrics were captured.")}>
          {t("Data updated:")} {ScholarStats.Updated}
        </span>
        <a className="freshness-chip freshness-link"
           href={ScholarStats.ProfileUrl}
           rel="noopener noreferrer"
           target="_blank"
        >
          {t("View on Google Scholar")}
        </a>
      </p>

      {/* The citation growth forecaster: a transparent trend estimate. */}
      <h2 className="result-group-label" id="citation-forecast">{t("Citation Forecast")}</h2>
      <Reveal>
        <div className="card">
          <div className="forecast-grid">
            <div className="freelance-stat">
              <span className="stat-value">{forecast.nextYear}</span>
              <span className="stat-label">{t("Projected Next Active Year")}</span>
            </div>
            <div className="freelance-stat">
              <span className="stat-value">{forecast.projectedOutputs}</span>
              <span className="stat-label">{t("Projected Total Outputs")}</span>
            </div>
            <div className="freelance-stat">
              <span className="stat-value">{forecast.citationsPerOutput}</span>
              <span className="stat-label">{t("Citations Per Output (today)")}</span>
            </div>
            <div className="freelance-stat">
              <span className="stat-value">{forecast.projectedCitations}</span>
              <span className="stat-label">{t("Projected Citations (if the rate holds)")}</span>
            </div>
          </div>
          <p className="page-footnote">
            <FaChartLine aria-hidden="true"/> Method: a least-squares line is fitted to the
            per-year output counts (the series behind the Publications-per-Year chart); the
            projected outputs are its next step, and the citation figure applies the current
            citations-per-output rate to the projected total. It is a trend estimate, not a promise.
          </p>
        </div>
      </Reveal>

      {/* The lazy recharts dashboard. */}
      <h2 className="result-group-label" id="research-analytics">{t("Research Charts")}</h2>
      <Suspense fallback={<div aria-busy="true" className="skeleton skeleton-chart" role="status"><span style={{height: "35%"}}></span><span style={{height: "60%"}}></span><span style={{height: "45%"}}></span><span style={{height: "75%"}}></span><span style={{height: "55%"}}></span><span style={{height: "30%"}}></span><span style={{height: "65%"}}></span><span style={{height: "40%"}}></span></div>}>
        <ChartsPanel/>
      </Suspense>

      {/* The advanced scientometric analytics: seasonality, Paretto, Lorenz, radar, and more. */}
      <h2 className="result-group-label" id="advanced-research-analytics">{t("Advanced Research Analytics")}</h2>
      <Suspense fallback={<div aria-busy="true" className="skeleton skeleton-chart" role="status"><span style={{height: "35%"}}></span><span style={{height: "60%"}}></span><span style={{height: "45%"}}></span><span style={{height: "75%"}}></span><span style={{height: "55%"}}></span><span style={{height: "30%"}}></span><span style={{height: "65%"}}></span><span style={{height: "40%"}}></span></div>}>
        <AdvancedCharts/>
      </Suspense>

      {/* The keyword word cloud: the research vocabulary at a glance. */}
      <h2 className="result-group-label" id="word-cloud">{t("Word Cloud")}</h2>
      <div className="card word-cloud-card">
        <div className="word-cloud">
          {keywordCloud.map(([word, count]) => (
            <span
                className="word-cloud-word"
                key={word}
                style={{ fontSize: Math.min(2.1, 0.72 + count * 0.062) + "rem", opacity: Math.min(1, 0.55 + count * 0.045) }}
                title={count + " titles"}
            >{word}</span>
          ))}
        </div>
        <p className="chart-caption">{t("Title occurrences")}</p>
        <button
            className="starred-toggle analytics-csv-btn"
            onClick={() => {
              const csv = BuildAnalyticsCSV();
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
              const link = document.createElement("a");
              link.download = "Hossam_Magdy_Balaha_Analytics.csv";
              link.href = URL.createObjectURL(blob);
              link.click();
              URL.revokeObjectURL(link.href);
            }}
            title={t("Download analytics CSV")}
            type="button"
        >
          <FaFileCsv aria-hidden="true"/> {t("Download analytics CSV")}
        </button>
      </div>

      {/* The live scholar metrics: fetched from the OpenAlex and
          Semantic Scholar public APIs (Web of Science exposes none) —
          the per-year citation curve and the most-cited works, with a
          skeleton while loading and a quiet hide when unreachable. */}
      {live.Loading ? (
        <div aria-busy="true" className="skeleton skeleton-chart" role="status">
          <span style={{height: "40%"}}></span><span style={{height: "62%"}}></span><span style={{height: "50%"}}></span><span style={{height: "74%"}}></span><span style={{height: "55%"}}></span><span style={{height: "36%"}}></span><span style={{height: "66%"}}></span><span style={{height: "44%"}}></span>
        </div>
      ) : null}
      {live.Data && (live.Data.OpenAlex || live.Data.Semantic) ? (
        <>
          <h2 className="result-group-label" id="live-scholar-metrics">{t("Live Scholar Metrics")}</h2>
          {insights ? (
            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-value">{insights.best.Count}</span>
                <span className="stat-label">{t("Best year")}: {insights.best.Year} · OpenAlex</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{insights.average}</span>
                <span className="stat-label">{t("Average per year")} · OpenAlex</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{insights.total}</span>
                <span className="stat-label">{t("Indexed works")} · OpenAlex</span>
              </div>
            </div>
          ) : null}
          <div className="stat-grid">
            {live.Data.OpenAlex ? (
              <>
                <div className="stat-card">
                  <span className="stat-value">{live.Data.OpenAlex.CitedBy.toLocaleString("en-US")}</span>
                  <span className="stat-label">{t("Citations")} · OpenAlex</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{live.Data.OpenAlex.HIndex}</span>
                  <span className="stat-label">{t("H-Index")} · OpenAlex</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{live.Data.OpenAlex.Works.toLocaleString("en-US")}</span>
                  <span className="stat-label">{t("Works")} · OpenAlex</span>
                </div>
              </>
            ) : null}
            {live.Data.Semantic ? (
              <>
                <div className="stat-card">
                  <span className="stat-value">{live.Data.Semantic.CitedBy.toLocaleString("en-US")}</span>
                  <span className="stat-label">{t("Citations")} · Semantic Scholar</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{live.Data.Semantic.HIndex}</span>
                  <span className="stat-label">{t("H-Index")} · Semantic Scholar</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{live.Data.Semantic.Papers.toLocaleString("en-US")}</span>
                  <span className="stat-label">{t("Papers")} · Semantic Scholar</span>
                </div>
              </>
            ) : null}
          </div>

          {/* The live citation curve (OpenAlex per-year citation counts). */}
          {live.Data.CitationsByYear && live.Data.CitationsByYear.length > 1 ? (
            <>
              <h3 className="card-title live-chart-title">{t("Citations by Year")}</h3>
              <p className="chart-sub">
                <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                {" "}{t("OpenAlex — the citations received per calendar year across all indexed works.")}
              </p>
              <div className="chart-box">
                <ResponsiveContainer height={280} width="100%">
                  <AreaChart data={live.Data.CitationsByYear} margin={{ bottom: 18, left: -16, right: 12, top: 12 }}>
                    <defs>
                      <linearGradient id="liveCitationsFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={theme.Primary} stopOpacity={0.45}/>
                        <stop offset="100%" stopColor={theme.Primary} stopOpacity={0.04}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
                    <XAxis dataKey="Year" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={12}/>
                    <YAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
                    <Tooltip content={<ChartTooltipPlain/>}/>
                    <Area dataKey="Count" fill="url(#liveCitationsFill)" name={t("Citations")} stroke={theme.Primary} strokeWidth={2.5} type="monotone"/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-caption">{t("Year")}</p>
            </>
          ) : null}

          {/* The most-cited works (OpenAlex). */}
          {live.Data.TopWorks && live.Data.TopWorks.length ? (
            <>
              <h3 className="card-title live-chart-title">{t("Top Cited Works")}</h3>
              <p className="chart-sub">
                <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                {" "}{t("OpenAlex — the most-cited indexed works, newest citation counts first.")}
              </p>
              <div className="chart-box">
                <ResponsiveContainer height={460} width="100%">
                  <BarChart data={live.Data.TopWorks} layout="vertical" margin={{ bottom: 8, left: 10, right: 40, top: 8 }}>
                    <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" horizontal={false}/>
                    <XAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
                    <YAxis
                          dataKey="Short"
                          stroke={theme.Muted}
                          tick={{ fill: theme.Muted, fontSize: 11 }}
                          tickFormatter={(value) => (value.length > 40 ? value.slice(0, 39) + "…" : value)}
                          type="category"
                          width={200}
                      />
                    <Tooltip content={<ChartTooltipPlain/>} cursor={{ fill: theme.Primary + "12" }}/>
                    <Bar dataKey="Cited" fill={theme.Primary} name={t("Citations")} radius={[0, 4, 4, 0]}>
                      {live.Data.TopWorks.map((entry, index) => (
                        <Cell fill={palette[index % palette.length]} key={entry.Title + index}/>
                      ))}
                      <LabelList dataKey="Cited" fill={theme.Ink} fontSize={11} position="right"/>
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-caption">{t("Citations")}</p>
            </>
          ) : null}

          {/* The works inventory charts: one OpenAlex call feeding the
              per-year histogram, the open-access split, the top venues,
              and the co-authors. */}
          {inv ? (
            <>
              <h3 className="card-title live-chart-title">{t("Publications by Year (live)")}</h3>
              <p className="chart-sub">
                <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                {" "}{t("OpenAlex — the indexed works per calendar year, straight from the works API.")}
              </p>
              <div className="chart-box">
                <ResponsiveContainer height={280} width="100%">
                  <AreaChart data={inv.ByYear} margin={{ bottom: 18, left: -16, right: 12, top: 12 }}>
                    <defs>
                      <linearGradient id="liveYearsFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={theme.Accent} stopOpacity={0.45}/>
                        <stop offset="100%" stopColor={theme.Accent} stopOpacity={0.04}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
                    <XAxis dataKey="Year" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={12}/>
                    <YAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
                    <Tooltip content={<ChartTooltipPlain/>}/>
                    <Area dataKey="Count" fill="url(#liveYearsFill)" name={t("Publications")} stroke={theme.Accent} strokeWidth={2.5} type="monotone"/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-caption">{t("Year")}</p>

              <h3 className="card-title live-chart-title">{t("Top Venues")}</h3>
              <p className="chart-sub">
                <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                {" "}{t("OpenAlex — the journals and conference proceedings with the most indexed works.")}
              </p>
              <div className="chart-box">
                <ResponsiveContainer height={340} width="100%">
                  <BarChart data={inv.Venues} layout="vertical" margin={{ bottom: 8, left: 10, right: 40, top: 8 }}>
                    <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" horizontal={false}/>
                    <XAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
                    <YAxis
                        dataKey="Label"
                        stroke={theme.Muted}
                        tick={{ fill: theme.Muted, fontSize: 11 }}
                        tickFormatter={(value) => (value.length > 32 ? value.slice(0, 31) + "…" : value)}
                        type="category"
                        width={210}
                    />
                    <Tooltip content={<ChartTooltipPlain/>} cursor={{ fill: theme.Primary + "12" }}/>
                    <Bar dataKey="Value" fill={theme.Accent} name={t("Publications")} radius={[0, 4, 4, 0]}>
                      {inv.Venues.map((entry, index) => (
                        <Cell fill={palette[index % palette.length]} key={entry.Label + index}/>
                      ))}
                      <LabelList dataKey="Value" fill={theme.Ink} fontSize={11} position="right"/>
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-caption">{t("Publications")}</p>

              <h3 className="card-title live-chart-title">{t("Top Co-Authors")}</h3>
              <p className="chart-sub">
                <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                {" "}{t("OpenAlex — the most frequent co-authors across the indexed works.")}
              </p>
              <div className="chart-box">
                <ResponsiveContainer height={340} width="100%">
                  <BarChart data={inv.CoAuthors} layout="vertical" margin={{ bottom: 8, left: 10, right: 40, top: 8 }}>
                    <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" horizontal={false}/>
                    <XAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
                    <YAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 11 }} type="category" width={180}/>
                    <Tooltip content={<ChartTooltipPlain/>} cursor={{ fill: theme.Primary + "12" }}/>
                    <Bar dataKey="Value" fill={theme.Primary} name={t("Shared works")} radius={[0, 4, 4, 0]}>
                      {inv.CoAuthors.map((entry, index) => (
                        <Cell fill={palette[index % palette.length]} key={entry.Label + index}/>
                      ))}
                      <LabelList dataKey="Value" fill={theme.Ink} fontSize={11} position="right"/>
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-caption">{t("Shared works")}</p>

              <h3 className="card-title live-chart-title">{t("Open Access Split")}</h3>
              <p className="chart-sub">
                <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                {" "}{t("OpenAlex — how much of the indexed output is freely readable.")}
              </p>
              <div className="chart-box chart-pie-row">
                <ResponsiveContainer height={230} width="100%">
                  <PieChart>
                    <Tooltip content={<ChartTooltipPlain/>}/>
                    <Pie data={inv.ByOa} dataKey="Value" innerRadius={62} nameKey="Label" outerRadius={100} paddingAngle={2}>
                      {inv.ByOa.map((entry, index) => (
                        <Cell fill={[theme.Primary, theme.Muted][index % 2]} key={entry.Label + index}/>
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-caption">{t("Works")}</p>
            </>
          ) : null}

          {/* The cross-index comparison: the static Google Scholar
              metrics against the live indexes, side by side — Google
              Scholar, OpenAlex, Semantic Scholar, Crossref, and PubMed.
              Each cell degrades to a dash when its index is
              unreachable. */}
          {live.Data ? (
            <>
              <h3 className="card-title live-chart-title">{t("Cross-Index Comparison")}</h3>
              <p className="chart-sub">
                <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                {" "}{t("Google Scholar (the CV's static metrics) against OpenAlex and Semantic Scholar.")}
              </p>
              <div className="table-wrap live-table-card">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t("Index")}</th>
                      <th>{t("Citations")}</th>
                      <th>{t("H-Index")}</th>
                      <th>{t("Indexed works")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Google Scholar</td>
                      <td>{ScholarStats.Citations}</td>
                      <td>{ScholarStats.HIndex}</td>
                      <td>{Papers.length + ConferencePapers.length + BookChapters.length}</td>
                    </tr>
                    <tr>
                      <td>OpenAlex</td>
                      <td>{live.Data.OpenAlex ? live.Data.OpenAlex.CitedBy.toLocaleString("en-US") : "—"}</td>
                      <td>{live.Data.OpenAlex ? live.Data.OpenAlex.HIndex : "—"}</td>
                      <td>{live.Data.OpenAlex ? live.Data.OpenAlex.Works.toLocaleString("en-US") : "—"}</td>
                    </tr>
                    <tr>
                      <td>Semantic Scholar</td>
                      <td>{live.Data.Semantic ? live.Data.Semantic.CitedBy.toLocaleString("en-US") : "—"}</td>
                      <td>{live.Data.Semantic ? live.Data.Semantic.HIndex : "—"}</td>
                      <td>{live.Data.Semantic ? live.Data.Semantic.Papers.toLocaleString("en-US") : "—"}</td>
                    </tr>
                    <tr>
                      <td>Crossref</td>
                      <td>{live.Data.Crossref ? live.Data.Crossref.CitedBy.toLocaleString("en-US") : "—"}</td>
                      <td>—</td>
                      <td>{live.Data.Crossref ? live.Data.Crossref.Works.toLocaleString("en-US") : "—"}</td>
                    </tr>
                    <tr>
                      <td>PubMed</td>
                      <td>—</td>
                      <td>—</td>
                      <td>{live.Data.PubMed ? live.Data.PubMed.Works.toLocaleString("en-US") : "—"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Crossref: the works-by-type histogram, built from the
                  CV's own DOIs. */}
              {live.Data.Crossref && live.Data.Crossref.ByType.length ? (
                <>
                  <h3 className="card-title live-chart-title">{t("Crossref Works by Type")}</h3>
                  <p className="chart-sub">
                    <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                    {" "}Crossref — the indexed output by document type, matched by the CV's own DOIs.
                  </p>
                  <div className="chart-box">
                    <ResponsiveContainer height={240} width="100%">
                      <BarChart data={live.Data.Crossref.ByType} margin={{ bottom: 8, left: -16, right: 20, top: 8 }}>
                        <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
                        <XAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 11 }}/>
                        <YAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
                        <Tooltip content={<ChartTooltipPlain/>} cursor={{ fill: theme.Primary + "12" }}/>
                        <Bar dataKey="Value" fill={theme.Accent} name={t("Indexed works")} radius={[4, 4, 0, 0]}>
                          {live.Data.Crossref.ByType.map((entry, index) => (
                            <Cell fill={palette[index % palette.length]} key={entry.Label + index}/>
                          ))}
                          <LabelList dataKey="Value" fill={theme.Ink} fontSize={11} position="top"/>
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="chart-caption">{t("Indexed works")}</p>
                </>
              ) : null}

              {/* PubMed: the indexed papers per year, from NCBI
                  E-utilities. */}
              {live.Data.PubMed && live.Data.PubMed.ByYear.length ? (
                <>
                  <h3 className="card-title live-chart-title">{t("PubMed Publications by Year")}</h3>
                  <p className="chart-sub">
                    <span className="live-chip"><span aria-hidden="true" className="live-dot"/> LIVE</span>
                    {" "}PubMed — the papers indexed in the biomedical library, per year.
                  </p>
                  <div className="chart-box">
                    <ResponsiveContainer height={260} width="100%">
                      <BarChart data={live.Data.PubMed.ByYear} margin={{ bottom: 18, left: -16, right: 12, top: 8 }}>
                        <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
                        <XAxis dataKey="Year" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={12}/>
                        <YAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
                        <Tooltip content={<ChartTooltipPlain/>} cursor={{ fill: theme.Primary + "12" }}/>
                        <Bar dataKey="Count" fill={theme.Primary} name={t("Publications")} radius={[4, 4, 0, 0]}>
                          <LabelList dataKey="Count" fill={theme.Ink} fontSize={11} position="top"/>
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="chart-caption">{t("Year")}</p>
                </>
              ) : null}
            </>
          ) : null}
        </>
      ) : null}

      {/* The way back to the records page. */}
      <Reveal>
        <div className="card analytics-link-card">
          <div>
            <h3 className="card-title">{t("Rankings, service & the ranking table")}</h3>
            <p className="xp-desc">
              The Top-1000 index, the scholarly service record, and the full ranking table with
              certificate links live on the Scholar Rankings page.
            </p>
          </div>
          <Link className="link-chip" to="/rankings">{t("Open Scholar Rankings")}</Link>
        </div>
      </Reveal>
    </div>
  );
}
