// The Skills & Tools page: the full engineering and research toolbox,
// grouped by category with live search and category quick-filters, plus
// a closing analytics section (stat strip + charts) computed from the
// CV's own projects, publications, applications, and courses.
import { useMemo, useState } from "react";
import { FaBrain, FaBook, FaChartBar, FaCode, FaCogs, FaGraduationCap, FaMicroscope, FaMobileAlt, FaPalette, FaServer } from "react-icons/fa";

import { UseAnchorFlash } from "@/Hooks/UseAnchorFlash";
import { PublicationSlug } from "@/Utils/Exports";

import PageAnalytics from "@/Components/PageAnalytics";
import { PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { Applications, BookChapters, ConferencePapers, Papers, Projects, Skills, Teaching } from "@/Data/DataIndex";

import { useLang } from "@/Data/LanguageContext";

// Map the data-file icon keys to react-icons.
const IconMap = {
  book: FaBook,
  brain: FaBrain,
  chart: FaChartBar,
  code: FaCode,
  gear: FaCogs,
  microscope: FaMicroscope,
  mobile: FaMobileAlt,
  palette: FaPalette,
  server: FaServer,
  teacher: FaGraduationCap,
};

// Build the corpus the usage analytics count against: every project,
// publication, application, and taught course in the shared data.
const Corpus = [
  ...Projects.map((item) => [item.Title, item.Badge ? item.Badge.Text : ""].join(" ")),
  ...Applications.map((item) => [item.Title, ...(item.Details || [])].join(" ")),
  ...[...Papers, ...ConferencePapers, ...BookChapters].map((item) => item.Title),
  ...Teaching.map((item) => [item.Title, ...(item.Details || [])].join(" ")),
].join(" \u2022 ").toLowerCase();

// Count how many CV outputs mention a skill (the first segment before a
// slash, so "C / C++" matches "C++", not the letter c alone).
function CountUsage(skill) {
  const needle = String(skill).toLowerCase().split("/")[0].trim();
  if (!needle || needle.length < 2) {
    return 0;
  }
  return Corpus.split("\u2022").filter((entry) => entry.includes(needle)).length;
}

// Export the Skills page component.
export default function SkillsPage() {
  const { t } = useLang();
  // Hold the keyword filter and the active category filter.
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("All");

  // Deep-link flash: a picked search result (#skills-<slug>) clears the
  // filters so the category card is visible, then centers and flashes it.
  UseAnchorFlash(["skills"], () => {
    setQuery("");
    setActive("All");
  });

  // Derive the category list and the filtered groups from the data.
  const { categories, totalItems } = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = Skills.map((category) => ({
      ...category,
      Items: category.Items.filter((item) => !needle || item.toLowerCase().includes(needle)),
    })).filter((category) => category.Items.length > 0);
    return { categories: list, totalItems: Skills.reduce((sum, category) => sum + category.Items.length, 0) };
  }, [query]);

  // Show the group matching the active filter (or every group on "All").
  const visible = active === "All" ? categories : categories.filter((category) => category.Category === active);

  // Derive the page analytics once from the shared data: the stat strip,
  // the per-category tool counts, the most-used tools across the CV's
  // own outputs, and the coverage split.
  const analytics = useMemo(() => {
    const totalTools = Skills.reduce((sum, category) => sum + category.Items.length, 0);
    // Per-category tool counts (and the tools with at least one CV
    // mention for the coverage split).
    const perCategory = [];
    let mentioned = 0;
    for (const category of Skills) {
      perCategory.push({ Label: category.Category, Value: category.Items.length });
      for (const item of category.Items) {
        if (CountUsage(item) > 0) {
          mentioned += 1;
        }
      }
    }
    perCategory.sort((a, b) => b.Value - a.Value);
    // The most-used tools across the CV's own outputs.
    const topUsed = [];
    for (const category of Skills) {
      for (const item of category.Items) {
        const usage = CountUsage(item);
        if (usage > 0) {
          topUsed.push({ Label: item, Value: usage });
        }
      }
    }
    topUsed.sort((a, b) => b.Value - a.Value || a.Label.localeCompare(b.Label));
    const top = topUsed.slice(0, 10);
    const statsRow = [
      { Value: totalTools, Label: "Tools in the toolbox" },
      { Value: Skills.length, Label: "Categories" },
      { Value: mentioned, Label: "Tools with CV evidence" },
      { Value: perCategory[0] ? perCategory[0].Label : "—", Label: "Largest category" },
      { Value: top[0] ? top[0].Value : 0, Label: "Mentions of the top tool" },
    ];
    const coverageData = [
      { Label: "Backed by CV outputs", Value: mentioned },
      { Label: "Listed without CV mention", Value: totalTools - mentioned },
    ];
    return { statsRow, perCategory, top, coverageData };
  }, []);

  // The chart cards for the closing analytics section.
  const analyticsCharts = [
    {
      Id: "skills-category-counts",
      Type: "hbar",
      Title: "Tools per Category",
      Note: "How many tools each toolbox category carries.",
      Data: analytics.perCategory,
      XKey: "Label",
      LabelWidth: 150,
      Series: [{ Key: "Value", Name: "Tools" }],
    },
    {
      Id: "skills-top-used",
      Type: "hbar",
      Title: "Most-Used Tools",
      Note: "Where a tool appears across the CV's own projects, publications, applications, and taught courses.",
      Data: analytics.top,
      XKey: "Label",
      LabelWidth: 150,
      Series: [{ Key: "Value", Name: "CV outputs mentioning it" }],
    },
    {
      Id: "skills-coverage",
      Type: "donut",
      Title: "Skills Backed by CV Evidence",
      Note: "How many tools the CV's own outputs actually mention.",
      Data: analytics.coverageData,
      XKey: "Label",
      Series: [{ Key: "Value", Name: "Tools" }],
    },
  ];

  // Render the page with its filter bar, the category groups, and the
  // closing analytics section.
  return (
    <div>
      <Seo
          Description="The complete skills and tools toolbox of Hossam Magdy Balaha: Python, PyTorch, TensorFlow, React, medical imaging, digital pathology, LaTeX, GitHub Actions, and more."
          Title="Skills & Tools"
      />
      <PageHeader
          Subtitle={Skills.length + " categories · " + totalItems + " tools across research, engineering, and teaching."}
          Title="Skills & Tools"
      />

      {/* Keyword filter and category quick-filters. */}
      <div className="filter-bar">
        <input
            aria-label={t("Filter by keyword…")}
            className="filter-input"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Filter skills…")}
            type="search"
            value={query}
        />
        <span className="filter-count">{visible.reduce((sum, group) => sum + group.Items.length, 0)} tools</span>
      </div>
      <div className="chip-row" role="group" aria-label="Filter by category">
        {["All", ...Skills.map((category) => category.Category)].map((name) => (
          <button
              aria-pressed={active === name}
              className={"chip" + (active === name ? " active" : "")}
              key={name}
              onClick={() => setActive(name)}
              type="button"
          >
            {name}
          </button>
        ))}
      </div>

      {/* The category groups with their tool tags. */}
      {visible.map((category, index) => {
        const Icon = IconMap[category.Icon] || FaCogs;
        return (
          <Reveal delay={index * 45} key={category.Category}>
            <section className="card skill-category" id={"skills-" + PublicationSlug(category.Category)}>
              <h3 className="card-title skill-category-title" id={"skills-cat-" + category.Category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}>
                <span className="skill-category-icon"><Icon aria-hidden="true"/></span>
                {category.Category}
                <span aria-hidden="true" className="skill-category-count" data-toc-skip="true">{category.Items.length}</span>
              </h3>
              <div className="skills-tags">
                {category.Items.map((item) => (
                  <span className="skill-tag" key={item}>{item}</span>
                ))}
              </div>
            </section>
          </Reveal>
        );
      })}

      {/* Empty state. */}
      {visible.length === 0 ? (
        <div className="search-empty">
          No tools match “{query}”. Try “PyTorch”, “React”, or “LaTeX”.
        </div>
      ) : null}

      {/* The page analytics: the toolbox at a glance, right before the
          global cite-this-page widget. */}
      <PageAnalytics
          Charts={analyticsCharts}
          Id="skills-analytics"
          Note="Every figure below is computed live from the shared CV data."
          Stats={analytics.statsRow}
          Title="Skills & Tools Analytics"
      />
    </div>
  );
}
