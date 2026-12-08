// Section analytics for the modern CV app pages.
//
// A reusable, data-driven analytics block placed at the end of content
// pages: an optional stat strip plus a grid of small themed charts
// (bar, horizontal bar, donut, or line) rendered with recharts, each in a
// card with a translated title, an optional note, and a PNG download
// button. Pages pass plain data — titles, series names, and stat labels
// are translated here through the shared dictionary.
import { FaDownload } from "react-icons/fa";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { UseThemeColors } from "@/Hooks/UseThemeColors";

import { useLang } from "@/Data/LanguageContext";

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

// Download one chart card as a PNG: serialize the chart's own SVG (the
// first svg inside the chart body, never the download icon), raster it on
// a 2x canvas, and save it through a blob link.
function DownloadChart(event) {
  const card = event.currentTarget.closest(".chart-card");
  const svg = card && card.querySelector(".chart-box svg");
  if (!svg) {
    return;
  }
  const source = new XMLSerializer().serializeToString(svg);
  const scale = 2;
  const width = svg.clientWidth || svg.width.baseVal.value || 640;
  const height = svg.clientHeight || svg.height.baseVal.value || 280;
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

// Export the page analytics section component.
export default function PageAnalytics({ Charts = [], Id, Note, Stats = [], Title }) {
  const { t } = useLang();
  // Read the live theme tokens for the chart colors.
  const theme = UseThemeColors();
  const palette = [theme.Primary, theme.Accent, "#f59e0b", "#8b5cf4", "#ef4444", "#10b981", "#06b6d4", "#f472b6"];

  // Resolve one series color: the explicit color, else the palette turn.
  const ColorOf = (series, index) => (series.Color === "muted" ? theme.Muted : series.Color || palette[index % palette.length]);

  // Render nothing when a page passes no charts at all.
  if (!Charts.length && !Stats.length) {
    return null;
  }
  return (
    <section className="page-analytics">
      <h2 className="result-group-label" id={Id}>{t(Title)}</h2>
      {Note ? <p className="chart-sub">{t(Note)}</p> : null}
      {Stats.length ? (
        <div className="stat-grid">
          {Stats.map((stat) => (
            <div className="stat-card" key={stat.Label}>
              <span className="stat-value">{stat.Value}</span>
              <span className="stat-label">{t(stat.Label)}</span>
            </div>
          ))}
        </div>
      ) : null}
      {Charts.length ? (
        <div className="charts-panel">
          {Charts.map((chart) => (
            <section className="card chart-card" id={chart.Id} key={chart.Id}>
              <div className="chart-title-row">
                <h3 className="card-title">{t(chart.Title)}</h3>
                <button
                    aria-label={t("Download this chart as a PNG")}
                    className="icon-button chart-download"
                    onClick={DownloadChart}
                    title={t("Download this chart as a PNG")}
                    type="button"
                >
                  <FaDownload aria-hidden="true"/>
                </button>
              </div>
              {chart.Note ? <p className="chart-sub">{t(chart.Note)}</p> : null}
              <div className="chart-box">
                {/* The vertical bar chart with optional stacking. */}
                {chart.Type === "bar" ? (
                  <ResponsiveContainer height={chart.Height || 260} width="100%">
                    <BarChart data={chart.Data} margin={{ bottom: 4, left: 0, right: 8, top: 12 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.Border} vertical={false}/>
                      <XAxis dataKey={chart.XKey} stroke={theme.Ink} tick={{ fontSize: 12 }}/>
                      <YAxis allowDecimals={false} stroke={theme.Ink} tick={{ fontSize: 12 }}/>
                      <Tooltip content={<ChartTooltip/>} cursor={{ fill: "rgba(127,127,127,0.12)" }}/>
                      {chart.Series.length > 1 ? <Legend/> : null}
                      {chart.Series.map((series, index) => (
                        <Bar
                            dataKey={series.Key}
                            fill={ColorOf(series, index)}
                            isAnimationActive={false}
                            key={series.Key}
                            name={t(series.Name)}
                            stackId={chart.Stacked ? "stack" : undefined}
                        />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
                {/* The horizontal bar chart for ranked categories. */}
                {chart.Type === "hbar" ? (
                  <ResponsiveContainer height={chart.Height || 280} width="100%">
                    <BarChart data={chart.Data} layout="vertical" margin={{ bottom: 4, left: 8, right: 24, top: 12 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.Border} horizontal={false}/>
                      <XAxis allowDecimals={false} stroke={theme.Ink} type="number"/>
                      <YAxis dataKey={chart.XKey} stroke={theme.Ink} tick={{ fontSize: 11 }} type="category" width={chart.LabelWidth || 150}/>
                      <Tooltip content={<ChartTooltip/>} cursor={{ fill: "rgba(127,127,127,0.12)" }}/>
                      {chart.Series.map((series, index) => (
                        <Bar
                            dataKey={series.Key}
                            fill={ColorOf(series, index)}
                            isAnimationActive={false}
                            key={series.Key}
                            name={t(series.Name)}
                        />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
                {/* The donut chart with a side legend. */}
                {chart.Type === "donut" ? (
                  <ResponsiveContainer height={chart.Height || 260} width="100%">
                    <PieChart>
                      <Tooltip content={<ChartTooltip/>}/>
                      <Pie
                          data={chart.Data}
                          dataKey={chart.Series[0].Key}
                          innerRadius="58%"
                          isAnimationActive={false}
                          nameKey={chart.XKey}
                          outerRadius="86%"
                      >
                        {chart.Data.map((row, index) => (
                          <Cell fill={palette[index % palette.length]} key={String(row[chart.XKey])}/>
                        ))}
                      </Pie>
                      <Legend formatter={(value) => t(value)}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : null}
                {/* The multi-line trend chart. */}
                {chart.Type === "line" ? (
                  <ResponsiveContainer height={chart.Height || 260} width="100%">
                    <LineChart data={chart.Data} margin={{ bottom: 4, left: 0, right: 8, top: 12 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.Border} vertical={false}/>
                      <XAxis dataKey={chart.XKey} stroke={theme.Ink} tick={{ fontSize: 12 }}/>
                      <YAxis stroke={theme.Ink} tick={{ fontSize: 12 }}/>
                      <Tooltip content={<ChartTooltip/>}/>
                      <Legend/>
                      {chart.Series.map((series, index) => (
                        <Line
                            dataKey={series.Key}
                            isAnimationActive={false}
                            key={series.Key}
                            name={t(series.Name)}
                            stroke={ColorOf(series, index)}
                            strokeWidth={2}
                            type="monotone"
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      ) : null}
    </section>
  );
}
