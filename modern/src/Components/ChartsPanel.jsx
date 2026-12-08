// Research analytics dashboard for the modern CV app.
//
// A lazy-loaded panel on top of recharts, fed by the same shared data
// files as every other view: publications per year (with value labels),
// the cumulative research trajectory, the publication mix, the most
// frequent venues, the top research keywords mined from the titles, and
// the certifications by issuer. Every chart is annotated (axis labels and
// on-bar values) and every chart shows exact values on hover. Colors
// follow the live theme tokens so light, dark, and high-contrast modes
// all stay on-palette.
import { useMemo } from "react";
import { FaDownload } from "react-icons/fa";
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

import { UseThemeColors } from "@/Hooks/UseThemeColors";
import {
  BookChapters,
  CareerCertifications,
  Certifications,
  ConferencePapers,
  ConferenceTalks,
  Papers,
  Profile,
} from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Pull the four-digit year out of a time text.
function YearOf(Entry) {
  const match = String(Entry.Time || "").match(/(19|20)\d{2}/);
  return match ? match[0] : "";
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

// Download one chart card as a PNG: serialize its recharts SVG, raster it
// on a 2x canvas for a crisp image, and save it through a blob link.
function DownloadChart(event) {
  const card = event.currentTarget.closest(".chart-card");
  // Scope to the chart body's own svg — the first svg in the card is the
  // download button's own icon, which must never be the exported image.
  const svg = card && (card.querySelector(".chart-box svg") || card.querySelector(".chart-pie-row svg") || card.querySelectorAll("svg")[1]);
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

// Export the analytics charts panel component.
export default function ChartsPanel() {
  const { t } = useLang();
  // Read the live theme tokens for the chart colors.
  const theme = UseThemeColors();
  const palette = [theme.Primary, theme.Accent, "#f59e0b", "#8b5cf4", "#ef4444", "#10b981", "#06b6d4", "#f472b6"];

  // Derive every chart dataset once from the shared data files.
  const datasets = useMemo(() => {
    const all = [...Papers, ...ConferencePapers, ...BookChapters];

    // Publications per year, with the running cumulative total.
    const yearMap = new Map();
    for (const entry of all) {
      const year = YearOf(entry);
      if (year) {
        yearMap.set(year, (yearMap.get(year) || 0) + 1);
      }
    }
    const years = Array.from(yearMap.entries())
      .map(([year, count]) => ({ Label: year, Publications: count }))
      .sort((a, b) => Number(a.Label) - Number(b.Label));
    let running = 0;
    const trajectory = years.map((row) => {
      running += row.Publications;
      return { Label: row.Label, Publications: row.Publications, Cumulative: running };
    });

    // The mix of publication types.
    const types = [
      { Label: "Journal Articles", Value: Papers.length },
      { Label: "Conference Papers", Value: ConferencePapers.length },
      { Label: "Book Chapters", Value: BookChapters.length },
    ];

    // The most frequent venues (top eight).
    const venueMap = new Map();
    for (const entry of all) {
      if (entry.Venue) {
        venueMap.set(entry.Venue, (venueMap.get(entry.Venue) || 0) + 1);
      }
    }
    const venues = Array.from(venueMap.entries())
      .map(([venue, count]) => ({ Label: venue.length > 30 ? venue.slice(0, 27) + "…" : venue, Publications: count }))
      .sort((a, b) => b.Publications - a.Publications)
      .slice(0, 8);

    // The top research keywords mined from the publication titles.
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
      .map(([word, count]) => ({ Label: word, Publications: count }))
      .filter((row) => row.Publications >= 4)
      .sort((a, b) => b.Publications - a.Publications)
      .slice(0, 10);

    // The effort-by-year stacks: papers, conference papers, talks, and
    // new roles per calendar year, mined from their Time fields.
    const effortYearMap = new Map();
    const CountEffort = (entries, field) => {
      for (const entry of entries) {
        const year = YearOf(entry);
        if (year) {
          const row = effortYearMap.get(year) || { Label: year, Journal: 0, Conference: 0, Talks: 0, Roles: 0 };
          row[field] += 1;
          effortYearMap.set(year, row);
        }
      }
    };
    CountEffort(Papers, "Journal");
    CountEffort(ConferencePapers, "Conference");
    CountEffort(ConferenceTalks, "Talks");
    CountEffort(Profile.Experience || [], "Roles");
    const effortByYear = Array.from(effortYearMap.values()).sort((a, b) => Number(a.Label) - Number(b.Label));

    // The total-effort mix for the donut: every effort category counted.
    const effortMix = [
      { Label: "Journal Articles", Value: Papers.length },
      { Label: "Conference Papers", Value: ConferencePapers.length },
      { Label: "Talks Given", Value: ConferenceTalks.length },
      { Label: "Professional Roles", Value: (Profile.Experience || []).length },
      { Label: "Certifications", Value: Certifications.length + CareerCertifications.length },
    ].filter((row) => row.Value > 0);

    // The certifications grouped by issuer (top eight).
    const issuerMap = new Map();
    for (const entry of [...Certifications, ...CareerCertifications]) {
      const issuer = String(entry.Issuer || "").split(" (")[0];
      if (issuer) {
        issuerMap.set(issuer, (issuerMap.get(issuer) || 0) + 1);
      }
    }
    const issuers = Array.from(issuerMap.entries())
      .map(([issuer, count]) => ({ Label: issuer.length > 26 ? issuer.slice(0, 23) + "…" : issuer, Certifications: count }))
      .sort((a, b) => b.Certifications - a.Certifications)
      .slice(0, 8);

    return { trajectory, types, venues, keywords, issuers, years, effortByYear, effortMix };
  }, []);

  // Render the annotated, hoverable charts with their section headings.
  return (
    <div className="charts-panel">
      {/* 1. Publications per year with on-bar value labels. */}
      <section className="card chart-card" id="publications-by-year">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Publications per Year")}</h3>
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
          {t("Peer-reviewed output per year across journals, conferences, and book chapters — hover any bar for the exact count.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={280} width="100%">
            <BarChart data={datasets.years} margin={{ bottom: 18, left: -16, right: 12, top: 18 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={14}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Publications") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Primary + "14" }}/>
              <Bar dataKey="Publications" fill={theme.Primary} name={t("Publications")} radius={[4, 4, 0, 0]}>
                <LabelList dataKey="Publications" fill={theme.Ink} fontSize={11} position="top"/>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
                <p className="chart-caption">{t("Year")}</p>
      </div>
      </section>

      {/* 2. The cumulative research trajectory. */}
      <section className="card chart-card" id="research-trajectory">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Research Trajectory (Cumulative)")}</h3>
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
          {t("The running total of indexed outputs over time — hover the curve for the cumulative and per-year values.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={280} width="100%">
            <AreaChart data={datasets.trajectory} margin={{ bottom: 18, left: -16, right: 12, top: 12 }}>
              <defs>
                <linearGradient id="trajectoryFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={theme.Accent} stopOpacity={0.45}/>
                  <stop offset="100%" stopColor={theme.Accent} stopOpacity={0.04}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={14}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Total publications") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
              <Tooltip content={<ChartTooltip/>}/>
              <Area dataKey="Cumulative" fill="url(#trajectoryFill)" name={t("Cumulative total")} stroke={theme.Accent} strokeWidth={2.5} type="monotone"/>
            </AreaChart>
          </ResponsiveContainer>
                <p className="chart-caption">{t("Year")}</p>
      </div>
      </section>

      {/* 3. The publication mix donut. */}
      <section className="card chart-card" id="publication-mix">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Publication Mix")}</h3>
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
          {t("How the")} {Papers.length + ConferencePapers.length + BookChapters.length} {t("indexed outputs split by type — hover a slice for the exact count.")}
        </p>
        <div className="chart-box chart-pie-row">
          <ResponsiveContainer height={230} width="100%">
            <PieChart>
              <Pie
                  data={datasets.types}
                  dataKey="Value"
                  innerRadius={52}
                  nameKey="Label"
                  outerRadius={86}
                  paddingAngle={3}
                  stroke="var(--mv-surface)"
              >
                {datasets.types.map((entry, index) => (
                  <Cell fill={palette[index % palette.length]} key={entry.Label}/>
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip/>}/>
            </PieChart>
          </ResponsiveContainer>
          <ul className="chart-legend">
            {datasets.types.map((entry, index) => (
              <li key={entry.Label}>
                <span aria-hidden="true" className="chart-tooltip-dot" style={{ background: palette[index % palette.length] }}/>
                {t(entry.Label)} — <strong>{entry.Value}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. The most frequent venues with on-bar values. */}
      <section className="card chart-card" id="top-venues">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Most Frequent Venues")}</h3>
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
          {t("Where the work appears most often (top eight by count) — hover a bar for the exact number of publications.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <BarChart data={datasets.venues} layout="vertical" margin={{ bottom: 8, left: 10, right: 40, top: 8 }}>
              <CartesianGrid horizontal={false} stroke={theme.Border} strokeDasharray="3 3"/>
              <XAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
              <YAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 11 }} type="category" width={200}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Accent + "12" }}/>
              <Bar dataKey="Publications" fill={theme.Accent} name={t("Publications")} radius={[0, 4, 4, 0]}>
                <LabelList dataKey="Publications" fill={theme.Ink} fontSize={11} position="right"/>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
                <p className="chart-caption">{t("Publications")}</p>
      </div>
      </section>

      {/* 5. The top research keywords mined from the titles. */}
      <section className="card chart-card" id="top-keywords">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Top Research Keywords")}</h3>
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
          {t("The recurring terms across all publication titles (stopwords removed, 4+ occurrences) — hover for the exact counts.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <BarChart data={datasets.keywords} layout="vertical" margin={{ bottom: 8, left: 10, right: 40, top: 8 }}>
              <CartesianGrid horizontal={false} stroke={theme.Border} strokeDasharray="3 3"/>
              <XAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
              <YAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 11 }} type="category" width={120}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Primary + "12" }}/>
              <Bar dataKey="Publications" fill={theme.Primary} name={t("Occurrences")} radius={[0, 4, 4, 0]}>
                <LabelList dataKey="Publications" fill={theme.Ink} fontSize={11} position="right"/>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
                <p className="chart-caption">{t("Title occurrences")}</p>
      </div>
      </section>

      {/* 6. The certifications grouped by issuer. */}
      <section className="card chart-card" id="certifications-by-issuer">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Certifications by Issuer")}</h3>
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
          {t("The institutions behind the")} {Certifications.length + CareerCertifications.length} {t("certifications and career exams (top eight) — hover for the exact counts.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <BarChart data={datasets.issuers} layout="vertical" margin={{ bottom: 8, left: 10, right: 40, top: 8 }}>
              <CartesianGrid horizontal={false} stroke={theme.Border} strokeDasharray="3 3"/>
              <XAxis allowDecimals={false} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} type="number"/>
              <YAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 11 }} type="category" width={190}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: "rgba(245, 158, 11, 0.12)" }}/>
              <Bar dataKey="Certifications" fill="#f59e0b" name={t("Certificates")} radius={[0, 4, 4, 0]}>
                <LabelList dataKey="Certifications" fill={theme.Ink} fontSize={11} position="right"/>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
                <p className="chart-caption">{t("Certificates")}</p>
      </div>
      </section>

      {/* 7. The effort-by-year stacked bars. */}
      <section className="card chart-card" id="effort-by-year">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Effort by Year")}</h3>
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
          {t("The combined yearly effort across journal articles, conference papers, talks, and new roles — hover any stack for the exact counts.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={300} width="100%">
            <BarChart data={datasets.effortByYear} margin={{ bottom: 18, left: -16, right: 12, top: 18 }}>
              <CartesianGrid stroke={theme.Border} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="Label" stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }} tickMargin={14}/>
              <YAxis allowDecimals={false} label={{ angle: -90, fill: theme.Muted, fontSize: 11, position: "insideLeft", textAnchor: "middle", value: t("Effort") }} stroke={theme.Muted} tick={{ fill: theme.Muted, fontSize: 12 }}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill: theme.Primary + "14" }}/>
              <Bar dataKey="Journal" fill={theme.Primary} name={t("Journal articles")} stackId="effort"/>
              <Bar dataKey="Conference" fill={theme.Accent} name={t("Conference papers")} stackId="effort"/>
              <Bar dataKey="Talks" fill="#f59e0b" name={t("Talks Given")} stackId="effort" radius={[4, 4, 0, 0]}/>
              <Bar dataKey="Roles" fill="#8b5cf4" name={t("New roles")} stackId="effort" radius={[4, 4, 0, 0]}/>
            </BarChart>
          </ResponsiveContainer>
                <p className="chart-caption">{t("Year")}</p>
      </div>
      </section>

      {/* 8. The total-effort mix donut. */}
      <section className="card chart-card" id="effort-mix">
        <div className="chart-title-row">
          <h3 className="card-title">{t("Total Effort Mix")}</h3>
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
          {t("Where the recorded effort went — every publication, talk, role, and certification counted once.")}
        </p>
        <div className="chart-box">
          <ResponsiveContainer height={280} width="100%">
            <PieChart>
              <Tooltip content={<ChartTooltip/>}/>
              <Pie data={datasets.effortMix} dataKey="Value" innerRadius={62} nameKey="Label" outerRadius={100} paddingAngle={2}>
                {datasets.effortMix.map((entry, index) => (
                  <Cell fill={palette[index % palette.length]} key={entry.Label}/>
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
